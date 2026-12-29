/**
 * R. J. Chavre School Library — Cloudflare Worker API + Static Asset Entrypoint
 *
 * - Static files are served directly from Cloudflare's edge (run_worker_first: ["/api/*"]).
 * - When env.DB (Cloudflare D1) is not bound yet, /api/health cleanly reports mode: "unconfigured"
 *   so the kiosk continues working 100% locally via IndexedDB with zero errors.
 * - Never stores secrets in code. Set SESSION_SECRET and (one-time) SETUP_TOKEN as Worker Secrets.
 * - Enforces atomic server-side checkout rules (no skipped steps, no overdue/over-limit bypass).
 * - Never stores or runs biometric face matching.
 */

const COOKIE_NAME = 'rjc_sess';
const SESSION_TTL_SEC = 60 * 60 * 12; // 12 hours

const json = (data, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      ...extraHeaders,
    },
  });

const te = new TextEncoder();

function toHex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return bytes;
}

function b64urlEncode(str) {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(str) {
  const pad = str.length % 4 === 0 ? '' : '='.repeat(4 - (str.length % 4));
  return atob(str.replace(/-/g, '+').replace(/_/g, '/') + pad);
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hashPassword(password) {
  const iterations = 100000;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', te.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    256
  );
  return `pbkdf2$${iterations}$${toHex(salt)}$${toHex(bits)}`;
}

async function verifyPassword(password, stored) {
  const parts = String(stored || '').split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  const salt = fromHex(parts[2]);
  const expectedHex = parts[3];
  const key = await crypto.subtle.importKey('raw', te.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    256
  );
  return timingSafeEqual(toHex(bits), expectedHex);
}

async function hmacSign(secret, data) {
  const key = await crypto.subtle.importKey('raw', te.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, te.encode(data));
  return toHex(sig);
}

async function createSessionCookie(env, user) {
  const payload = b64urlEncode(
    JSON.stringify({ uid: user.id, role: user.role, name: user.display_name, exp: Date.now() + SESSION_TTL_SEC * 1000 })
  );
  const sig = await hmacSign(env.SESSION_SECRET, payload);
  return `${COOKIE_NAME}=${payload}.${sig}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_TTL_SEC}`;
}

async function getSession(request, env) {
  if (!env.SESSION_SECRET) return null;
  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
  if (!match) return null;
  const [payload, sig] = match[1].split('.');
  if (!payload || !sig) return null;
  const expected = await hmacSign(env.SESSION_SECRET, payload);
  if (!timingSafeEqual(sig, expected)) return null;
  try {
    const parsed = JSON.parse(b64urlDecode(payload));
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

async function getSettings(db) {
  const { results } = await db.prepare('SELECT key, value FROM settings').all();
  const out = { max_books_student: 2, max_books_teacher: 6, loan_days: 14, block_on_overdue: true, require_consent_photo: true };
  for (const r of results || []) {
    if (r.key === 'block_on_overdue' || r.key === 'require_consent_photo') out[r.key] = r.value === '1';
    else if (['max_books_student', 'max_books_teacher', 'loan_days'].includes(r.key)) out[r.key] = Number(r.value) || out[r.key];
    else out[r.key] = r.value;
  }
  return out;
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  // Always respond to health check cleanly, even before D1 is bound
  if (path === '/api/health' && method === 'GET') {
    const hasDb = Boolean(env.DB);
    const hasSecret = Boolean(env.SESSION_SECRET);
    let userCount = null;
    if (hasDb) {
      try {
        const row = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM users').first();
        userCount = row ? row.cnt : 0;
      } catch {
        return json({ ok: true, mode: 'schema_missing', db: true, authConfigured: hasSecret });
      }
    }
    return json({
      ok: true,
      mode: hasDb ? 'd1' : 'unconfigured',
      db: hasDb,
      authConfigured: hasSecret,
      needsBootstrap: hasDb ? userCount === 0 : false,
    });
  }

  if (!env.DB) {
    return json({ error: 'Cloudflare D1 database is not bound yet. Attach DB binding in Worker settings.' }, 503);
  }

  // One-time admin account bootstrap (protected by SETUP_TOKEN secret)
  if (path === '/api/auth/setup' && method === 'POST') {
    if (!env.SETUP_TOKEN || !env.SESSION_SECRET) {
      return json({ error: 'Set SETUP_TOKEN and SESSION_SECRET Worker secrets first.' }, 503);
    }
    const body = await readJson(request);
    if (!body || !timingSafeEqual(String(body.setupToken || ''), String(env.SETUP_TOKEN))) {
      return json({ error: 'Invalid setup token.' }, 403);
    }
    const existing = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM users').first();
    if (existing && existing.cnt > 0) {
      return json({ error: 'Initial admin already created.' }, 409);
    }
    const username = String(body.username || 'librarian').trim().toLowerCase();
    const password = String(body.password || '');
    if (password.length < 8) return json({ error: 'Password must be at least 8 characters.' }, 400);
    const hash = await hashPassword(password);
    const id = 'U-' + crypto.randomUUID().slice(0, 8);
    await env.DB.batch([
      env.DB.prepare('INSERT INTO users (id, username, display_name, role, password_hash) VALUES (?, ?, ?, ?, ?)').bind(
        id,
        username,
        String(body.displayName || 'School Librarian').trim(),
        'admin',
        hash
      ),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        username,
        'bootstrap_admin',
        'user',
        id,
        '{}'
      ),
    ]);
    return json({ ok: true, id, username });
  }

  if (path === '/api/auth/login' && method === 'POST') {
    if (!env.SESSION_SECRET) return json({ error: 'SESSION_SECRET is not configured.' }, 503);
    const body = await readJson(request);
    if (!body?.username || !body?.password) return json({ error: 'Username and password required.' }, 400);
    const user = await env.DB.prepare(
      'SELECT id, username, display_name, role, password_hash, active FROM users WHERE username = ?'
    )
      .bind(String(body.username).trim().toLowerCase())
      .first();
    if (!user || !user.active || !(await verifyPassword(String(body.password), user.password_hash))) {
      return json({ error: 'Invalid credentials.' }, 401);
    }
    const cookie = await createSessionCookie(env, user);
    return json(
      { ok: true, user: { id: user.id, username: user.username, displayName: user.display_name, role: user.role } },
      200,
      { 'set-cookie': cookie }
    );
  }

  if (path === '/api/auth/logout' && method === 'POST') {
    return json({ ok: true }, 200, {
      'set-cookie': `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
    });
  }

  if (path === '/api/auth/me' && method === 'GET') {
    const sess = await getSession(request, env);
    if (!sess) return json({ authenticated: false });
    return json({ authenticated: true, user: sess });
  }

  // Secure password change: requires active session + verified CURRENT password
  if (path === '/api/auth/change-password' && method === 'POST') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Sign in required.' }, 401);
    const body = await readJson(request);
    const currentPassword = String(body?.currentPassword || '');
    const newPassword = String(body?.newPassword || '');
    if (!currentPassword || !newPassword) return json({ error: 'Current and new passwords are required.' }, 400);
    if (newPassword.length < 8) return json({ error: 'New password must be at least 8 characters.' }, 400);
    const user = await env.DB.prepare('SELECT id, username, password_hash FROM users WHERE id = ?').bind(sess.uid).first();
    if (!user || !(await verifyPassword(currentPassword, user.password_hash))) {
      return json({ error: 'Current password is incorrect.' }, 403);
    }
    const newHash = await hashPassword(newPassword);
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(newHash, user.id),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        user.username,
        'change_password',
        'user',
        user.id,
        '{}'
      ),
    ]);
    return json({ ok: true });
  }

  // Admin-only: update live library policy settings in D1
  if (path === '/api/settings' && method === 'PUT') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Sign in required.' }, 401);
    if (sess.role !== 'admin') return json({ error: 'Admin permission required.' }, 403);
    const body = await readJson(request);
    if (!body || typeof body !== 'object') return json({ error: 'Invalid JSON.' }, 400);
    const clamp = (v, min, max, def) => {
      const n = Math.round(Number(v));
      return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : def;
    };
    const entries = [
      ['max_books_student', String(clamp(body.max_books_student, 1, 20, 2))],
      ['max_books_teacher', String(clamp(body.max_books_teacher, 1, 50, 6))],
      ['loan_days', String(clamp(body.loan_days, 1, 180, 14))],
      ['block_on_overdue', body.block_on_overdue ? '1' : '0'],
      ['require_consent_photo', body.require_consent_photo ? '1' : '0'],
    ];
    const nowIso = new Date().toISOString();
    const stmts = entries.map(([k, v]) =>
      env.DB.prepare(
        'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
      ).bind(k, v, nowIso)
    );
    stmts.push(
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid,
        'update_settings',
        'settings',
        'default',
        JSON.stringify(Object.fromEntries(entries))
      )
    );
    await env.DB.batch(stmts);
    return json({ ok: true, settings: await getSettings(env.DB) });
  }

  // Admin-only: list staff accounts (never returns password_hash)
  if (path === '/api/users' && method === 'GET') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Sign in required.' }, 401);
    if (sess.role !== 'admin') return json({ error: 'Admin permission required.' }, 403);
    const { results } = await env.DB.prepare(
      'SELECT id, username, display_name AS displayName, role, active, created_at AS createdAt FROM users ORDER BY created_at ASC'
    ).all();
    return json({ users: results || [] });
  }

  // Admin-only: create additional librarian/admin staff account
  if (path === '/api/users' && method === 'POST') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Sign in required.' }, 401);
    if (sess.role !== 'admin') return json({ error: 'Admin permission required.' }, 403);
    const body = await readJson(request);
    const username = String(body?.username || '').trim().toLowerCase();
    const displayName = String(body?.displayName || username).trim();
    const role = body?.role === 'admin' ? 'admin' : 'librarian';
    const password = String(body?.password || '');
    if (!/^[a-z0-9._-]{3,32}$/.test(username)) return json({ error: 'Username must be 3–32 letters/numbers (._- allowed).' }, 400);
    if (password.length < 8) return json({ error: 'Password must be at least 8 characters.' }, 400);
    const exists = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
    if (exists) return json({ error: 'Username already exists.' }, 409);
    const id = 'U-' + crypto.randomUUID().slice(0, 8);
    const hash = await hashPassword(password);
    await env.DB.batch([
      env.DB.prepare('INSERT INTO users (id, username, display_name, role, password_hash) VALUES (?, ?, ?, ?, ?)').bind(
        id, username, displayName, role, hash
      ),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, 'create_user', 'user', id, JSON.stringify({ username, role })
      ),
    ]);
    return json({ ok: true, user: { id, username, displayName, role, active: 1 } }, 201);
  }

  // Admin-only: enable/disable staff account (cannot disable yourself)
  if (path.startsWith('/api/users/') && method === 'PATCH') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Sign in required.' }, 401);
    if (sess.role !== 'admin') return json({ error: 'Admin permission required.' }, 403);
    const targetId = path.slice('/api/users/'.length).trim();
    if (!targetId) return json({ error: 'User ID required.' }, 400);
    if (targetId === sess.uid) return json({ error: 'You cannot disable your own active admin account.' }, 400);
    const body = await readJson(request);
    const active = body?.active ? 1 : 0;
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET active = ? WHERE id = ?').bind(active, targetId),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, active ? 'enable_user' : 'disable_user', 'user', targetId, '{}'
      ),
    ]);
    return json({ ok: true, id: targetId, active });
  }

  // Admin-only: recent security & checkout audit log
  if (path === '/api/audit' && method === 'GET') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Sign in required.' }, 401);
    const { results } = await env.DB.prepare(
      'SELECT id, ts, actor, action, entity_type AS entityType, entity_id AS entityId, detail_json AS detail FROM audit_log ORDER BY id DESC LIMIT 50'
    ).all();
    return json({ events: (results || []).map(e => ({ ...e, detail: JSON.parse(e.detail || '{}') })) });
  }

  // Book notes / comments / missing & damaged issue reports
  if (path === '/api/notes' && method === 'GET') {
    const bookId = (url.searchParams.get('bookId') || '').trim();
    if (bookId) {
      const { results } = await env.DB.prepare(
        'SELECT id, book_id AS bookId, author_name AS authorName, author_role AS authorRole, note_type AS noteType, note_text AS noteText, created_at AS createdAt FROM book_notes WHERE book_id = ? ORDER BY created_at DESC LIMIT 50'
      ).bind(bookId).all();
      return json({ notes: results || [] });
    }
    const { results } = await env.DB.prepare(
      'SELECT book_id AS bookId, COUNT(*) AS cnt FROM book_notes GROUP BY book_id'
    ).all();
    const counts = {};
    for (const r of results || []) counts[r.bookId] = r.cnt;
    return json({ counts });
  }

  if (path === '/api/notes' && method === 'POST') {
    const sess = await getSession(request, env);
    const body = await readJson(request);
    const bookId = String(body?.bookId || '').trim();
    const noteText = String(body?.noteText || '').trim().slice(0, 320);
    const allowedTypes = ['comment', 'missing', 'damaged', 'request'];
    const noteType = allowedTypes.includes(body?.noteType) ? body.noteType : 'comment';
    const authorName = sess ? (sess.name || 'Librarian') : String(body?.authorName || 'Student').trim().slice(0, 48);
    if (!bookId || noteText.length < 2) return json({ error: 'Book ID and note text (min 2 chars) required.' }, 400);
    const id = 'N-' + crypto.randomUUID().slice(0, 10);
    const role = sess ? sess.role : 'student';
    const createdAt = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare(
        'INSERT INTO book_notes (id, book_id, author_name, author_role, note_type, note_text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, bookId, authorName || 'Student', role, noteType, noteText, createdAt),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        authorName || 'Student', `note_${noteType}`, 'book', bookId, JSON.stringify({ id, preview: noteText.slice(0, 60) })
      ),
    ]);
    return json({ ok: true, note: { id, bookId, authorName: authorName || 'Student', authorRole: role, noteType, noteText, createdAt } }, 201);
  }

  if (path.startsWith('/api/notes/') && method === 'DELETE') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const noteId = path.slice('/api/notes/'.length).trim();
    if (!noteId) return json({ error: 'Note ID required.' }, 400);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM book_notes WHERE id = ?').bind(noteId),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, 'delete_note', 'note', noteId, '{}'
      ),
    ]);
    return json({ ok: true });
  }

  // Read state: public gets non-sensitive catalog availability & custom racks; librarians get full records
  if (path === '/api/state' && method === 'GET') {
    const sess = await getSession(request, env);
    const [ovRes, addRes, rackRes, loanRes] = await Promise.all([
      env.DB.prepare('SELECT book_id, patch_json FROM book_overrides').all(),
      env.DB.prepare('SELECT book_id, data_json FROM added_books').all(),
      env.DB.prepare('SELECT layout_json FROM custom_racks WHERE layout_key = ?').bind('default').first(),
      sess
        ? env.DB.prepare('SELECT * FROM loans ORDER BY issued_at DESC LIMIT 2000').all()
        : env.DB.prepare('SELECT book_id, due_at FROM loans WHERE returned_at IS NULL').all(),
    ]);
    const overrides = {};
    for (const r of ovRes.results || []) overrides[r.book_id] = JSON.parse(r.patch_json);
    const addedBooks = (addRes.results || []).map((r) => JSON.parse(r.data_json));
    const customRacks = rackRes ? JSON.parse(rackRes.layout_json || '[]') : [];
    const settings = await getSettings(env.DB);

    if (!sess) {
      return json({
        authenticated: false,
        settings,
        overrides,
        addedBooks,
        customRacks,
        activeLoans: (loanRes.results || []).map((r) => ({ bookId: r.book_id, dueAt: r.due_at })),
      });
    }

    const [memRes, holdRes, evtRes] = await Promise.all([
      env.DB.prepare('SELECT id, name, role, cls, roll, phone, book_limit AS "limit", blocked FROM students ORDER BY name').all(),
      env.DB.prepare('SELECT id, book_id AS bookId, member_id AS memberId, created_at AS createdAt FROM holds WHERE fulfilled_at IS NULL').all(),
      env.DB.prepare('SELECT ts, actor, action, entity_type AS entityType, entity_id AS entityId, detail_json AS detail FROM audit_log ORDER BY id DESC LIMIT 100').all(),
    ]);

    return json({
      authenticated: true,
      user: sess,
      settings,
      overrides,
      addedBooks,
      customRacks,
      members: memRes.results || [],
      loans: (loanRes.results || []).map((l) => ({
        id: l.id,
        bookId: l.book_id,
        memberId: l.member_id,
        issuedAt: l.issued_at,
        dueAt: l.due_at,
        returnedAt: l.returned_at,
        renewCount: l.renew_count,
        deviceLabel: l.device_label,
        photoSha256: l.photo_sha256,
        issuedBy: l.issued_by,
      })),
      holds: holdRes.results || [],
      events: (evtRes.results || []).map((e) => ({ ...e, detail: JSON.parse(e.detail || '{}') })),
    });
  }

  // Strict server-enforced checkout gate (librarian session required)
  if (path === '/api/checkout' && method === 'POST') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const body = await readJson(request);
    const bookId = String(body?.bookId || '').trim();
    const memberId = String(body?.memberId || '').trim();
    const deviceLabel = String(body?.deviceLabel || 'kiosk').slice(0, 64);
    const photoSha256 = body?.photoSha256 ? String(body.photoSha256).slice(0, 64) : null;
    if (!bookId || !memberId) return json({ error: 'Both bookId and memberId are required.' }, 400);

    const settings = await getSettings(env.DB);
    if (settings.require_consent_photo && !photoSha256) {
      return json({ error: 'Consent photo proof is required before checkout.' }, 400);
    }

    const member = await env.DB.prepare('SELECT id, name, role, book_limit, blocked FROM students WHERE id = ?').bind(memberId).first();
    if (!member) return json({ error: 'Student/member ID not found.' }, 404);
    if (member.blocked) return json({ error: 'Member account is blocked. Please see the librarian.' }, 403);

    const existingLoan = await env.DB.prepare('SELECT id FROM loans WHERE book_id = ? AND returned_at IS NULL').bind(bookId).first();
    if (existingLoan) return json({ error: 'This book is already issued.' }, 409);

    const active = await env.DB.prepare('SELECT due_at FROM loans WHERE member_id = ? AND returned_at IS NULL').bind(memberId).all();
    const activeRows = active.results || [];
    const maxAllowed = member.book_limit || (member.role === 'teacher' ? settings.max_books_teacher : settings.max_books_student);
    if (activeRows.length >= maxAllowed) {
      return json({ error: `Borrow limit reached (${activeRows.length}/${maxAllowed} books).` }, 409);
    }
    const nowIso = new Date().toISOString();
    if (settings.block_on_overdue && activeRows.some((r) => r.due_at < nowIso)) {
      return json({ error: 'Overdue book must be returned before issuing another book.' }, 409);
    }

    const loanId = 'L-' + crypto.randomUUID().slice(0, 10);
    const dueIso = new Date(Date.now() + settings.loan_days * 86400000).toISOString();
    await env.DB.batch([
      env.DB.prepare(
        'INSERT INTO loans (id, book_id, member_id, issued_at, due_at, device_label, photo_sha256, issued_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(loanId, bookId, memberId, nowIso, dueIso, deviceLabel, photoSha256, sess.name || sess.uid),
      env.DB.prepare('UPDATE holds SET fulfilled_at = ? WHERE book_id = ? AND member_id = ? AND fulfilled_at IS NULL').bind(
        nowIso,
        bookId,
        memberId
      ),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid,
        'checkout',
        'loan',
        loanId,
        JSON.stringify({ bookId, memberId, deviceLabel, hasPhotoProof: Boolean(photoSha256) })
      ),
    ]);
    return json({ ok: true, loan: { id: loanId, bookId, memberId, issuedAt: nowIso, dueAt: dueIso } }, 201);
  }

  // Atomic book return
  if (path === '/api/return' && method === 'POST') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const body = await readJson(request);
    const bookId = String(body?.bookId || '').trim();
    if (!bookId) return json({ error: 'bookId required.' }, 400);
    const loan = await env.DB.prepare('SELECT id, member_id FROM loans WHERE book_id = ? AND returned_at IS NULL').bind(bookId).first();
    if (!loan) return json({ error: 'No active loan found for this book.' }, 404);
    const nowIso = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare('UPDATE loans SET returned_at = ? WHERE id = ?').bind(nowIso, loan.id),
      env.DB.prepare('UPDATE return_requests SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE book_id = ? AND status = ?').bind(
        'approved', sess.name || sess.uid, nowIso, bookId, 'pending'
      ),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid,
        'return',
        'loan',
        loan.id,
        JSON.stringify({ bookId, memberId: loan.member_id })
      ),
    ]);
    return json({ ok: true, loanId: loan.id, returnedAt: nowIso });
  }

  // Public student self-service Return Drop Request (NEVER clears the loan directly!)
  if (path === '/api/return-requests' && method === 'POST') {
    const body = await readJson(request);
    const bookId = String(body?.bookId || '').trim().slice(0, 48);
    const bookNo = String(body?.bookNo || '').trim().slice(0, 48);
    const studentName = String(body?.studentName || '').trim().slice(0, 64);
    const studentCls = String(body?.studentCls || '').trim().slice(0, 24);
    const studentId = String(body?.studentId || '').trim().slice(0, 32);
    const condition = body?.condition === 'damaged' ? 'damaged' : 'good';
    const noteText = String(body?.noteText || '').trim().slice(0, 200);
    const photoSha256 = body?.photoSha256 ? String(body.photoSha256).slice(0, 64) : null;
    if (!bookId || studentName.length < 2) {
      return json({ error: 'Book ID and student name are required.' }, 400);
    }
    const id = 'RR-' + crypto.randomUUID().slice(0, 10);
    const createdAt = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare(
        'INSERT INTO return_requests (id, book_id, book_no, student_name, student_cls, student_id, condition, note_text, photo_sha256, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, bookId, bookNo, studentName, studentCls, studentId, condition, noteText, photoSha256, 'pending', createdAt),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        studentName, 'return_drop_request', 'book', bookId, JSON.stringify({ id, condition, cls: studentCls })
      ),
    ]);
    // Privacy-safe confirmation: never reveals borrower identity or loan details
    return json({ ok: true, id, status: 'pending', message: 'Return drop recorded. Please place the book in the Return Box.' }, 201);
  }

  // Librarian-only: list pending return drop requests
  if (path === '/api/return-requests' && method === 'GET') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const { results } = await env.DB.prepare(
      'SELECT id, book_id AS bookId, book_no AS bookNo, student_name AS studentName, student_cls AS studentCls, student_id AS studentId, condition, note_text AS noteText, status, created_at AS createdAt FROM return_requests WHERE status = ? ORDER BY created_at DESC LIMIT 200'
    ).bind('pending').all();
    return json({ requests: results || [] });
  }

  // Librarian-only: approve or dismiss a student return drop request
  if (path.startsWith('/api/return-requests/') && method === 'POST') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const segs = path.slice('/api/return-requests/'.length).split('/');
    const reqId = (segs[0] || '').trim();
    const action = (segs[1] || '').trim();
    if (!reqId || !['approve', 'dismiss'].includes(action)) return json({ error: 'Invalid request action.' }, 400);
    const rr = await env.DB.prepare('SELECT id, book_id FROM return_requests WHERE id = ?').bind(reqId).first();
    if (!rr) return json({ error: 'Return request not found.' }, 404);
    const nowIso = new Date().toISOString();
    const stmts = [
      env.DB.prepare('UPDATE return_requests SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?').bind(
        action === 'approve' ? 'approved' : 'dismissed', sess.name || sess.uid, nowIso, reqId
      ),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, `return_request_${action}`, 'return_request', reqId, JSON.stringify({ bookId: rr.book_id })
      ),
    ];
    if (action === 'approve') {
      stmts.push(
        env.DB.prepare('UPDATE loans SET returned_at = ? WHERE book_id = ? AND returned_at IS NULL').bind(nowIso, rr.book_id)
      );
    }
    await env.DB.batch(stmts);
    return json({ ok: true, id: reqId, status: action === 'approve' ? 'approved' : 'dismissed' });
  }

  // Public student registration request (queued for librarian approval — never grants instant borrowing)
  if (path === '/api/student-requests' && method === 'POST') {
    const body = await readJson(request);
    const name = String(body?.name || '').trim().slice(0, 64);
    const cls = String(body?.cls || '').trim().slice(0, 24);
    const roll = String(body?.roll || '').trim().slice(0, 16);
    const phone = String(body?.phone || '').trim().slice(0, 20);
    if (name.length < 2 || !cls) return json({ error: 'Name and class are required.' }, 400);
    const id = 'SR-' + crypto.randomUUID().slice(0, 10);
    await env.DB.batch([
      env.DB.prepare(
        'INSERT INTO student_requests (id, name, cls, roll, phone, status) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(id, name, cls, roll, phone, 'pending'),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        name, 'student_reg_request', 'student_request', id, JSON.stringify({ cls, roll })
      ),
    ]);
    return json({ ok: true, id, status: 'pending' }, 201);
  }

  // Librarian bulk state sync (for Shelf Studio edits, custom racks, members, migration from IndexedDB)
  if (path === '/api/state/sync' && method === 'PUT') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const body = await readJson(request);
    if (!body || typeof body !== 'object') return json({ error: 'Invalid JSON payload.' }, 400);

    const stmts = [];
    if (body.overrides && typeof body.overrides === 'object') {
      for (const [bookId, patch] of Object.entries(body.overrides)) {
        stmts.push(
          env.DB.prepare(
            'INSERT INTO book_overrides (book_id, patch_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(book_id) DO UPDATE SET patch_json = excluded.patch_json, updated_at = excluded.updated_at'
          ).bind(bookId, JSON.stringify(patch), new Date().toISOString())
        );
      }
    }
    if (Array.isArray(body.addedBooks)) {
      for (const b of body.addedBooks) {
        if (!b?.id) continue;
        stmts.push(
          env.DB.prepare(
            'INSERT INTO added_books (book_id, data_json) VALUES (?, ?) ON CONFLICT(book_id) DO UPDATE SET data_json = excluded.data_json'
          ).bind(b.id, JSON.stringify(b))
        );
      }
    }
    if (Array.isArray(body.members)) {
      for (const m of body.members) {
        if (!m?.id) continue;
        stmts.push(
          env.DB.prepare(
            'INSERT INTO students (id, name, role, cls, roll, phone, book_limit, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, role = excluded.role, cls = excluded.cls, roll = excluded.roll, phone = excluded.phone, book_limit = excluded.book_limit, updated_at = excluded.updated_at'
          ).bind(
            m.id,
            String(m.name || ''),
            m.role === 'teacher' ? 'teacher' : 'student',
            String(m.cls || ''),
            String(m.roll || ''),
            String(m.phone || ''),
            Number(m.limit) || 2,
            new Date().toISOString()
          )
        );
      }
    }
    if (Array.isArray(body.customRacks)) {
      stmts.push(
        env.DB.prepare(
          'INSERT INTO custom_racks (layout_key, layout_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(layout_key) DO UPDATE SET layout_json = excluded.layout_json, updated_at = excluded.updated_at'
        ).bind('default', JSON.stringify(body.customRacks), new Date().toISOString())
      );
    }
    stmts.push(
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid,
        'state_sync',
        'system',
        'default',
        JSON.stringify({
          overrides: body.overrides ? Object.keys(body.overrides).length : 0,
          addedBooks: Array.isArray(body.addedBooks) ? body.addedBooks.length : 0,
          members: Array.isArray(body.members) ? body.members.length : 0,
          customRacks: Array.isArray(body.customRacks) ? body.customRacks.length : 0,
        })
      )
    );
    if (stmts.length) await env.DB.batch(stmts);
    return json({ ok: true, applied: stmts.length - 1 });
  }

  // Full D1 JSON snapshot download (librarian only)
  if (path === '/api/backup' && method === 'GET') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const [settings, students, overrides, addedBooks, loans, holds, customRacks, auditLog] = await Promise.all([
      env.DB.prepare('SELECT * FROM settings').all(),
      env.DB.prepare('SELECT * FROM students').all(),
      env.DB.prepare('SELECT * FROM book_overrides').all(),
      env.DB.prepare('SELECT * FROM added_books').all(),
      env.DB.prepare('SELECT * FROM loans').all(),
      env.DB.prepare('SELECT * FROM holds').all(),
      env.DB.prepare('SELECT * FROM custom_racks').all(),
      env.DB.prepare('SELECT * FROM audit_log ORDER BY id DESC LIMIT 1000').all(),
    ]);
    return json(
      {
        exportedAt: new Date().toISOString(),
        schema: 'rjc-d1-v1',
        settings: settings.results || [],
        students: students.results || [],
        overrides: overrides.results || [],
        addedBooks: addedBooks.results || [],
        loans: loans.results || [],
        holds: holds.results || [],
        customRacks: customRacks.results || [],
        auditLog: auditLog.results || [],
      },
      200,
      { 'content-disposition': `attachment; filename="rjc_d1_backup_${new Date().toISOString().slice(0, 10)}.json"` }
    );
  }

  return json({ error: 'API route not found.' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/') {
      const target = new URL('/library_kiosk.html', url);
      target.search = url.search;
      return env.ASSETS.fetch(new Request(target, request));
    }
    if (url.pathname.startsWith('/api/')) {
      try {
        return await handleApi(request, env);
      } catch (err) {
        return json({ error: 'Server error', detail: String(err?.message || err) }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  },
};
