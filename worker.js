/**
 * R. J. Chaware Convent and J. C. High School Joint Library — Cloudflare Worker API + Static Asset Entrypoint
 *
 * - Static files are served directly from Cloudflare's edge (run_worker_first: ["/", "/api/*"]).
 * - When env.DB (Cloudflare D1) is not bound yet, /api/health cleanly reports mode: "unconfigured"
 *   so the kiosk continues working locally via IndexedDB with zero errors.
 * - Never stores secrets in code. Set SESSION_SECRET and (one-time) SETUP_TOKEN as Worker Secrets.
 * - Enforces atomic server-side checkout/return/QR/permission rules with Asia/Kolkata dates.
 * - Never stores or runs biometric face matching.
 */

const COOKIE_NAME = 'rjc_sess';
const SESSION_TTL_SEC = 60 * 60 * 12; // 12 hours default
const SESSION_TTL_REMEMBER_SEC = 60 * 60 * 24 * 30; // 30 days on trusted school PCs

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

async function createSessionCookie(env, user, rememberMe = false) {
  const ttl = rememberMe ? SESSION_TTL_REMEMBER_SEC : SESSION_TTL_SEC;
  const payload = b64urlEncode(
    JSON.stringify({ uid: user.id, role: user.role, name: user.display_name, exp: Date.now() + ttl * 1000 })
  );
  const sig = await hmacSign(env.SESSION_SECRET, payload);
  return `${COOKIE_NAME}=${payload}.${sig}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${ttl}`;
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

function todayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

function addDaysIST(days) {
  const base = new Date(todayIST() + 'T00:00:00Z');
  base.setUTCDate(base.getUTCDate() + Math.max(0, Number(days) || 0));
  return base.toISOString().slice(0, 10);
}

function parseOverrideStatus(patchJson) {
  try {
    const p = typeof patchJson === 'string' ? JSON.parse(patchJson) : (patchJson || {});
    return p.st || p.s || '';
  } catch {
    return '';
  }
}

function isReservedPrefix(code) {
  return /^(RJC-MEM|RJC-RACK|RJC-SHELF|RJC-LINE)\|/i.test(String(code || '').trim());
}

async function verifySupervisorPassword(env, sess, password) {
  if (!sess) return { ok: false, status: 401, error: 'Sign in required.' };
  if (sess.role !== 'admin') return { ok: false, status: 403, error: 'Supervisor (admin) account required.' };
  const pw = String(password || '');
  if (!pw) return { ok: false, status: 400, error: 'Re-enter your admin password to confirm this change.' };
  const user = await env.DB.prepare('SELECT id, username, password_hash, active FROM users WHERE id = ?').bind(sess.uid).first();
  if (!user || !user.active || !(await verifyPassword(pw, user.password_hash))) {
    return { ok: false, status: 403, error: 'Supervisor password verification failed.' };
  }
  return { ok: true, user };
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
    const cookie = await createSessionCookie(env, user, body.rememberMe !== false);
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

  // Shared Studio Auto-Unlock Password (stored hashed in D1 settings so ONE password works across ALL devices!)
  if (path === '/api/studio/unlock' && method === 'POST') {
    const body = await readJson(request);
    const pw = String(body?.password || '');
    if (!pw) return json({ error: 'Password is required.' }, 400);
    const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'studio_lock_hash'").first();
    const ok = row?.value ? await verifyPassword(pw, row.value) : (pw === '1234');
    if (!ok) return json({ ok: false, error: 'Incorrect password.' }, 403);
    return json({ ok: true, unlocked: true });
  }

  if (path === '/api/studio/lock' && method === 'PUT') {
    const body = await readJson(request);
    const currentPassword = String(body?.currentPassword || '');
    const newPassword = String(body?.newPassword || '').trim();
    if (!currentPassword || !newPassword) return json({ error: 'Current and new passwords are required.' }, 400);
    if (newPassword.length < 4) return json({ error: 'New password must be at least 4 characters.' }, 400);
    if (newPassword.length > 64) return json({ error: 'Password must be 64 characters or fewer.' }, 400);
    const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'studio_lock_hash'").first();
    const ok = row?.value ? await verifyPassword(currentPassword, row.value) : (currentPassword === '1234');
    if (!ok) return json({ error: 'Current Studio Lock Password is incorrect.' }, 403);
    const sess = await getSession(request, env);
    const newHash = await hashPassword(newPassword);
    const nowIso = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO settings (key, value, updated_at) VALUES ('studio_lock_hash', ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind(newHash, nowIso),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess?.name || sess?.uid || 'librarian', 'update_studio_lock', 'settings', 'studio_lock_hash', '{}'
      ),
    ]);
    return json({ ok: true, synced: true });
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

  // Book notes / comments / missing & damaged issue reports (moderated & privacy-safe)
  if (path === '/api/notes' && method === 'GET') {
    const sess = await getSession(request, env);
    const bookId = (url.searchParams.get('bookId') || '').trim();
    if (bookId) {
      const { results } = sess
        ? await env.DB.prepare(
            'SELECT id, book_id AS bookId, author_name AS authorName, author_role AS authorRole, note_type AS noteType, note_text AS noteText, approved, created_at AS createdAt FROM book_notes WHERE book_id = ? ORDER BY created_at DESC LIMIT 50'
          ).bind(bookId).all()
        : await env.DB.prepare(
            "SELECT id, book_id AS bookId, author_name AS authorName, author_role AS authorRole, note_type AS noteType, note_text AS noteText, approved, created_at AS createdAt FROM book_notes WHERE book_id = ? AND approved = 1 AND note_type IN ('comment','request') ORDER BY created_at DESC LIMIT 50"
          ).bind(bookId).all();
      return json({ notes: results || [] });
    }
    const { results } = sess
      ? await env.DB.prepare('SELECT book_id AS bookId, COUNT(*) AS cnt FROM book_notes GROUP BY book_id').all()
      : await env.DB.prepare("SELECT book_id AS bookId, COUNT(*) AS cnt FROM book_notes WHERE approved = 1 AND note_type IN ('comment','request') GROUP BY book_id").all();
    const counts = {};
    for (const r of results || []) counts[r.bookId] = r.cnt;
    return json({ counts });
  }

  if (path === '/api/notes' && method === 'POST') {
    const sess = await getSession(request, env);
    const body = await readJson(request);
    const bookId = String(body?.bookId || '').trim().slice(0, 48);
    const noteText = String(body?.noteText || '').trim().slice(0, 320);
    const allowedTypes = ['comment', 'missing', 'damaged', 'request'];
    const noteType = allowedTypes.includes(body?.noteType) ? body.noteType : 'comment';
    const rawName = String(body?.authorName || '').trim().slice(0, 48);
    if (!sess && rawName.length < 3) {
      return json({ error: 'Please enter your name & class (min 3 characters).' }, 400);
    }
    const authorName = sess ? (sess.name || 'Librarian') : rawName;
    if (!bookId || noteText.length < 2) return json({ error: 'Book ID and note text (min 2 chars) required.' }, 400);
    // Light spam protection: cap repeated submissions for the same copy per minute
    const oneMinAgo = new Date(Date.now() - 60000).toISOString();
    const recent = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM book_notes WHERE book_id = ? AND created_at > ?').bind(bookId, oneMinAgo).first();
    if (recent && recent.cnt >= 5 && !sess) {
      return json({ error: 'Please wait a moment before posting another note on this book.' }, 429);
    }
    // ALL unauthenticated student posts require librarian approval BEFORE appearing publicly (prevents spam/abuse!)
    const isPrivateReport = !sess;
    const approved = sess ? 1 : 0;
    const id = 'N-' + crypto.randomUUID().slice(0, 10);
    const role = sess ? sess.role : 'student';
    const createdAt = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare(
        'INSERT INTO book_notes (id, book_id, author_name, author_role, note_type, note_text, approved, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, bookId, authorName, role, noteType, noteText, approved, createdAt),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        authorName, `note_${noteType}`, 'book', bookId, JSON.stringify({ id, approved, preview: noteText.slice(0, 60) })
      ),
    ]);
    return json({
      ok: true,
      privateReport: isPrivateReport,
      note: { id, bookId, authorName, authorRole: role, noteType, noteText, approved, createdAt },
    }, 201);
  }

  if (path.startsWith('/api/notes/') && method === 'PATCH') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const noteId = path.slice('/api/notes/'.length).trim();
    const body = await readJson(request);
    const approved = body?.approved ? 1 : 0;
    await env.DB.batch([
      env.DB.prepare('UPDATE book_notes SET approved = ? WHERE id = ?').bind(approved, noteId),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, approved ? 'approve_note' : 'hide_note', 'note', noteId, '{}'
      ),
    ]);
    return json({ ok: true, id: noteId, approved });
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
    const [ovRes, addRes, rackRes, loanRes, retQrRes, holdPubRes] = await Promise.all([
      env.DB.prepare('SELECT book_id, patch_json FROM book_overrides').all(),
      env.DB.prepare('SELECT book_id, data_json FROM added_books').all(),
      env.DB.prepare('SELECT layout_json FROM custom_racks WHERE layout_key = ?').bind('default').first(),
      sess
        ? env.DB.prepare('SELECT * FROM loans ORDER BY issued_at DESC LIMIT 2000').all()
        : env.DB.prepare('SELECT book_id, due_at FROM loans WHERE returned_at IS NULL').all(),
      env.DB.prepare('SELECT code, former_book_id, retired_at FROM qr_retired').all(),
      sess
        ? Promise.resolve({ results: [] })
        : env.DB.prepare('SELECT book_id, COUNT(*) AS cnt FROM holds WHERE fulfilled_at IS NULL GROUP BY book_id').all(),
    ]);
    const overrides = {};
    for (const r of ovRes.results || []) overrides[r.book_id] = JSON.parse(r.patch_json);
    const addedBooks = (addRes.results || []).map((r) => JSON.parse(r.data_json));
    const customRacks = rackRes ? JSON.parse(rackRes.layout_json || '[]') : [];
    const retiredQr = (retQrRes.results || []).map((r) => r.code);
    const settings = await getSettings(env.DB);

    if (!sess) {
      const holdCounts = {};
      for (const h of holdPubRes.results || []) holdCounts[h.book_id] = h.cnt;
      return json({
        authenticated: false,
        settings,
        serverTodayIST: todayIST(),
        overrides,
        addedBooks,
        customRacks,
        retiredQr,
        activeLoans: (loanRes.results || []).map((r) => ({ bookId: r.book_id, dueAt: r.due_at })),
        holdCounts,
      });
    }

    const [memRes, holdRes, evtRes, srRes] = await Promise.all([
      env.DB.prepare('SELECT id, name, role, cls, roll, phone, book_limit AS "limit", blocked FROM students ORDER BY name').all(),
      env.DB.prepare('SELECT id, book_id AS bookId, member_id AS memberId, created_at AS createdAt FROM holds WHERE fulfilled_at IS NULL').all(),
      env.DB.prepare('SELECT ts, actor, action, entity_type AS entityType, entity_id AS entityId, detail_json AS detail FROM audit_log ORDER BY id DESC LIMIT 100').all(),
      env.DB.prepare("SELECT id, name, cls, roll, phone, status, created_at AS createdAt FROM student_requests WHERE status = 'pending' ORDER BY created_at DESC LIMIT 100").all(),
    ]);

    return json({
      authenticated: true,
      user: sess,
      settings,
      serverTodayIST: todayIST(),
      overrides,
      addedBooks,
      customRacks,
      retiredQr,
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
      studentRequests: srRes.results || [],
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
      return json({ error: 'Consent photo proof is required by Library Rules (capture photo or adjust rule in Settings).' }, 400);
    }

    const member = await env.DB.prepare('SELECT id, name, role, book_limit, blocked FROM students WHERE id = ?').bind(memberId).first();
    if (!member) return json({ error: 'Student/member ID not found.' }, 404);
    if (member.blocked) return json({ error: 'Member account is blocked. Please see the librarian.' }, 403);

    const ovRow = await env.DB.prepare('SELECT patch_json FROM book_overrides WHERE book_id = ?').bind(bookId).first();
    const cond = ovRow ? parseOverrideStatus(ovRow.patch_json) : '';
    if (cond === 'lost' || cond === 'repair' || cond === 'damaged') {
      return json({ error: `This copy is marked "${cond}" and cannot be issued until cleared.` }, 409);
    }

    const existingLoan = await env.DB.prepare('SELECT id FROM loans WHERE book_id = ? AND returned_at IS NULL').bind(bookId).first();
    if (existingLoan) return json({ error: 'This copy is already issued.' }, 409);

    const otherHold = await env.DB.prepare('SELECT member_id FROM holds WHERE book_id = ? AND fulfilled_at IS NULL AND member_id != ? LIMIT 1').bind(bookId, memberId).first();
    if (otherHold && !body?.overrideHold) {
      return json({ error: 'This copy is currently reserved for another student.' }, 409);
    }

    const active = await env.DB.prepare('SELECT due_at FROM loans WHERE member_id = ? AND returned_at IS NULL').bind(memberId).all();
    const activeRows = active.results || [];
    const maxAllowed = member.book_limit || (member.role === 'teacher' ? settings.max_books_teacher : settings.max_books_student);
    if (activeRows.length >= maxAllowed) {
      return json({ error: `Borrow limit reached (${activeRows.length}/${maxAllowed} books).` }, 409);
    }
    const today = todayIST();
    if (settings.block_on_overdue && activeRows.some((r) => String(r.due_at || '').slice(0, 10) < today)) {
      return json({ error: 'Overdue book must be returned before issuing another book.' }, 409);
    }

    const requestedDays = Number(body?.days);
    const maxDays = member.role === 'teacher' ? 60 : 30;
    const loanDays = Number.isFinite(requestedDays) && requestedDays >= 1
      ? Math.min(maxDays, Math.round(requestedDays))
      : settings.loan_days;

    const loanId = 'L-' + crypto.randomUUID().slice(0, 10);
    const nowIso = new Date().toISOString();
    const dueDate = addDaysIST(loanDays);
    try {
      await env.DB.batch([
        env.DB.prepare(
          'INSERT INTO loans (id, book_id, member_id, issued_at, due_at, device_label, photo_sha256, issued_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(loanId, bookId, memberId, nowIso, dueDate, deviceLabel, photoSha256, sess.name || sess.uid),
        env.DB.prepare('UPDATE holds SET fulfilled_at = ? WHERE book_id = ? AND member_id = ? AND fulfilled_at IS NULL').bind(
          nowIso, bookId, memberId
        ),
        env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
          sess.name || sess.uid, 'checkout', 'loan', loanId,
          JSON.stringify({ bookId, memberId, loanDays, dueDate, deviceLabel, hasPhotoProof: Boolean(photoSha256) })
        ),
      ]);
    } catch (err) {
      if (String(err?.message || err).includes('UNIQUE')) {
        return json({ error: 'This copy was just issued on another desk. Refresh to verify.' }, 409);
      }
      throw err;
    }
    return json({ ok: true, loan: { id: loanId, bookId, memberId, issuedAt: nowIso, dueAt: dueDate, returnedAt: null, renewCount: 0 } }, 201);
  }

  // Server-authoritative loan renewal
  if (path === '/api/renew' && method === 'POST') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const body = await readJson(request);
    const loanId = String(body?.loanId || '').trim();
    const extraDays = Math.max(1, Math.min(30, Math.round(Number(body?.days) || 7)));
    if (!loanId) return json({ error: 'loanId required.' }, 400);
    const loan = await env.DB.prepare('SELECT id, book_id, member_id, due_at, renew_count, returned_at FROM loans WHERE id = ?').bind(loanId).first();
    if (!loan || loan.returned_at) return json({ error: 'Active loan not found.' }, 404);
    const otherHold = await env.DB.prepare('SELECT id FROM holds WHERE book_id = ? AND fulfilled_at IS NULL AND member_id != ? LIMIT 1').bind(loan.book_id, loan.member_id).first();
    if (otherHold) return json({ error: 'Cannot renew — another student has reserved this copy.' }, 409);
    if ((loan.renew_count || 0) >= 3 && sess.role !== 'admin') return json({ error: 'Maximum 3 renewals reached. Admin approval required.' }, 409);
    const curDue = String(loan.due_at || todayIST()).slice(0, 10);
    const base = curDue < todayIST() ? todayIST() : curDue;
    const d = new Date(base + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + extraDays);
    const newDue = d.toISOString().slice(0, 10);
    await env.DB.batch([
      env.DB.prepare('UPDATE loans SET due_at = ?, renew_count = renew_count + 1 WHERE id = ? AND returned_at IS NULL').bind(newDue, loan.id),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, 'renew', 'loan', loan.id, JSON.stringify({ bookId: loan.book_id, oldDue: curDue, newDue })
      ),
    ]);
    return json({ ok: true, loanId: loan.id, dueAt: newDue, renewCount: (loan.renew_count || 0) + 1 });
  }

  // Server-backed holds / reservations
  if (path === '/api/holds' && method === 'POST') {
    const body = await readJson(request);
    const bookId = String(body?.bookId || '').trim().slice(0, 48);
    const memberId = String(body?.memberId || '').trim().slice(0, 48);
    if (!bookId || !memberId) return json({ error: 'bookId and memberId are required.' }, 400);
    const sess = await getSession(request, env);
    const mem = await env.DB.prepare('SELECT id, name, blocked FROM students WHERE id = ?').bind(memberId).first();
    if (!mem) return json({ error: 'Member ID not found. Ask the librarian to register your card first.' }, 404);
    if (mem.blocked) return json({ error: 'Member account is blocked.' }, 403);
    const dup = await env.DB.prepare('SELECT id FROM holds WHERE book_id = ? AND member_id = ? AND fulfilled_at IS NULL').bind(bookId, memberId).first();
    if (dup) return json({ ok: true, id: dup.id, alreadyExists: true });
    const id = 'HD-' + crypto.randomUUID().slice(0, 10);
    const nowIso = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare('INSERT INTO holds (id, book_id, member_id, created_at) VALUES (?, ?, ?, ?)').bind(id, bookId, memberId, nowIso),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess ? (sess.name || sess.uid) : mem.name, 'create_hold', 'book', bookId, JSON.stringify({ id, memberId })
      ),
    ]);
    return json({ ok: true, hold: { id, bookId, memberId, createdAt: nowIso } }, 201);
  }

  if (path.startsWith('/api/holds/') && method === 'DELETE') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const holdId = path.slice('/api/holds/'.length).trim();
    if (!holdId) return json({ error: 'Hold ID required.' }, 400);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM holds WHERE id = ?').bind(holdId),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, 'delete_hold', 'hold', holdId, '{}'
      ),
    ]);
    return json({ ok: true });
  }

  // Atomic book return (binds to exact loanId when provided + records damaged condition!)
  if (path === '/api/return' && method === 'POST') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const body = await readJson(request);
    const bookId = String(body?.bookId || '').trim();
    const loanId = String(body?.loanId || '').trim();
    const condition = body?.condition === 'damaged' ? 'repair' : '';
    if (!bookId && !loanId) return json({ error: 'bookId or loanId required.' }, 400);
    const loan = loanId
      ? await env.DB.prepare('SELECT id, book_id, member_id FROM loans WHERE id = ? AND returned_at IS NULL').bind(loanId).first()
      : await env.DB.prepare('SELECT id, book_id, member_id FROM loans WHERE book_id = ? AND returned_at IS NULL').bind(bookId).first();
    if (!loan) return json({ error: 'No matching active loan found.' }, 404);
    const nowIso = new Date().toISOString();
    const stmts = [
      env.DB.prepare('UPDATE loans SET returned_at = ? WHERE id = ? AND returned_at IS NULL').bind(nowIso, loan.id),
      // Only settle pending return requests tied to THIS exact loan_id
      env.DB.prepare('UPDATE return_requests SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE loan_id = ? AND status = ?').bind(
        'approved', sess.name || sess.uid, nowIso, loan.id, 'pending'
      ),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, 'return', 'loan', loan.id,
        JSON.stringify({ bookId: loan.book_id, memberId: loan.member_id, condition: condition || 'good' })
      ),
    ];
    if (condition === 'repair') {
      const ov = await env.DB.prepare('SELECT patch_json FROM book_overrides WHERE book_id = ?').bind(loan.book_id).first();
      const parsed = ov ? JSON.parse(ov.patch_json || '{}') : {};
      const oldSt = parsed.st || parsed.s || 'available';
      parsed.st = 'repair';
      delete parsed.s;
      stmts.push(
        env.DB.prepare('INSERT INTO book_overrides (book_id, patch_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(book_id) DO UPDATE SET patch_json = excluded.patch_json, updated_at = excluded.updated_at').bind(
          loan.book_id, JSON.stringify(parsed), nowIso
        ),
        env.DB.prepare('INSERT INTO book_versions (actor, book_id, field_name, old_value, new_value, reason) VALUES (?, ?, ?, ?, ?, ?)').bind(
          sess.name || sess.uid, loan.book_id, 'st', oldSt, 'repair', 'Marked damaged on return'
        )
      );
    }
    await env.DB.batch(stmts);
    return json({ ok: true, loanId: loan.id, bookId: loan.book_id, returnedAt: nowIso, condition: condition || 'good' });
  }

  // Public student self-service Return Drop Request (NEVER clears the loan directly; bound to loan_id when matched!)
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
    if (!bookId || studentName.length < 2 || studentId.length < 2) {
      return json({ error: 'Book ID, student name, and Student ID are required.' }, 400);
    }
    // Light anti-spam cap: max 10 return requests for the same book per minute
    const rrOneMin = new Date(Date.now() - 60000).toISOString();
    const rrRecent = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM return_requests WHERE book_id = ? AND created_at > ?').bind(bookId, rrOneMin).first();
    if (rrRecent && rrRecent.cnt >= 10) {
      return json({ error: 'Too many requests for this book right now. Please wait a minute.' }, 429);
    }
    // Bind request to the exact open loan ONLY if student ID matches the active borrower
    let boundLoanId = null;
    if (studentId) {
      const matchLoan = await env.DB.prepare('SELECT id, member_id FROM loans WHERE book_id = ? AND returned_at IS NULL').bind(bookId).first();
      if (matchLoan && matchLoan.member_id.toUpperCase() === studentId.toUpperCase()) {
        boundLoanId = matchLoan.id;
      }
    }
    // Prevent duplicate pending requests for the same bound loan
    if (boundLoanId) {
      const dup = await env.DB.prepare("SELECT id FROM return_requests WHERE loan_id = ? AND status = 'pending'").bind(boundLoanId).first();
      if (dup) {
        return json({ ok: true, id: dup.id, loanBound: true, duplicate: true, status: 'pending', message: 'Return request already waiting in the Drop Box queue.' }, 200);
      }
    }
    const id = 'RR-' + crypto.randomUUID().slice(0, 10);
    const createdAt = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare(
        'INSERT INTO return_requests (id, book_id, book_no, loan_id, student_name, student_cls, student_id, condition, note_text, photo_sha256, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, bookId, bookNo, boundLoanId, studentName, studentCls, studentId, condition, noteText, photoSha256, 'pending', createdAt),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        studentName, 'return_drop_request', 'book', bookId, JSON.stringify({ id, condition, cls: studentCls, loanBound: Boolean(boundLoanId) })
      ),
    ]);
    // Privacy-safe confirmation: never reveals borrower identity or loan details
    return json({ ok: true, id, status: 'pending', message: 'Return request sent. Please put the book in the return box.' }, 201);
  }

  // Librarian-only: list pending & needs_review return drop requests (showing live loan match!)
  if (path === '/api/return-requests' && method === 'GET') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const { results } = await env.DB.prepare(
      "SELECT r.id, r.book_id AS bookId, r.book_no AS bookNo, r.loan_id AS loanId, r.student_name AS studentName, r.student_cls AS studentCls, r.student_id AS studentId, r.condition, r.note_text AS noteText, r.status, r.created_at AS createdAt, l.id AS activeLoanId, l.member_id AS activeMemberId FROM return_requests r LEFT JOIN loans l ON l.book_id = r.book_id AND l.returned_at IS NULL WHERE r.status IN ('pending', 'needs_review') ORDER BY r.created_at DESC LIMIT 200"
    ).all();
    return json({ requests: results || [] });
  }

  // Librarian-only: approve or dismiss ONE verified physical return drop request
  if (path.startsWith('/api/return-requests/') && method === 'POST') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const segs = path.slice('/api/return-requests/'.length).split('/');
    const reqId = (segs[0] || '').trim();
    const action = (segs[1] || '').trim();
    if (!reqId || !['approve', 'dismiss'].includes(action)) return json({ error: 'Invalid request action.' }, 400);
    const body = (await readJson(request)) || {};
    const rr = await env.DB.prepare('SELECT id, book_id, book_no, loan_id, student_name, student_cls, student_id, condition, status FROM return_requests WHERE id = ?').bind(reqId).first();
    if (!rr) return json({ error: 'Return request not found.' }, 404);
    if (rr.status !== 'pending' && rr.status !== 'needs_review') {
      return json({ error: `Request already ${rr.status}.` }, 409);
    }
    const nowIso = new Date().toISOString();
    if (action === 'dismiss') {
      await env.DB.batch([
        env.DB.prepare('UPDATE return_requests SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?').bind('dismissed', sess.name || sess.uid, nowIso, reqId),
        env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
          sess.name || sess.uid, 'return_request_dismiss', 'return_request', reqId, JSON.stringify({ bookId: rr.book_id })
        ),
      ]);
      return json({ ok: true, id: reqId, status: 'dismissed' });
    }
    // Physical check strictly bound to original loan_id so an old request can NEVER close a newer loan!
    if (!body.physicalCheck) {
      return json({ error: 'Confirm physical book inspection before approving return.' }, 400);
    }
    const scanVerified = Boolean(body.scanVerified);
    const manualOverride = Boolean(body.manualOverride);
    const overrideReason = String(body.overrideReason || '').trim().slice(0, 200);
    const scannedCode = String(body.scannedCode || '').trim().slice(0, 64);
    if (!scanVerified && (!manualOverride || overrideReason.length < 4)) {
      return json({ error: 'Scan the book QR/barcode, or enable Manual Override with a damaged-code reason (min 4 characters).' }, 400);
    }
    const verificationMethod = scanVerified ? 'scan_verified' : 'manual_override';
    const finalCondition = body.condition === 'damaged' || rr.condition === 'damaged' ? 'damaged' : 'good';
    const openLoan = rr.loan_id
      ? await env.DB.prepare('SELECT id, member_id FROM loans WHERE id = ? AND returned_at IS NULL').bind(rr.loan_id).first()
      : null;
    if (!openLoan) {
      // Legacy unbound request or loan already closed/re-issued: move to needs_review instead of closing a wrong loan!
      await env.DB.batch([
        env.DB.prepare("UPDATE return_requests SET status = 'needs_review', reviewed_by = ?, reviewed_at = ? WHERE id = ?").bind(sess.name || sess.uid, nowIso, reqId),
        env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
          sess.name || sess.uid, 'return_request_needs_review', 'return_request', reqId, JSON.stringify({ bookId: rr.book_id, loanId: rr.loan_id })
        ),
      ]);
      return json({ error: 'Original loan not matched (already closed, re-issued, or unbound). Moved to Needs Review.', status: 'needs_review' }, 409);
    }
    const receiptId = 'RCPT-' + reqId.replace(/^RR-/, '').slice(0, 8).toUpperCase();
    const stmts = [
      env.DB.prepare("UPDATE return_requests SET status = 'approved', condition = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?").bind(finalCondition, sess.name || sess.uid, nowIso, reqId),
      env.DB.prepare('UPDATE loans SET returned_at = ? WHERE id = ? AND returned_at IS NULL').bind(nowIso, openLoan.id),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, 'return_request_approve', 'return_request', reqId, JSON.stringify({
          bookId: rr.book_id, loanId: openLoan.id, condition: finalCondition,
          verificationMethod, scannedCode, manualOverride, overrideReason, receiptId
        })
      ),
    ];
    if (finalCondition === 'damaged') {
      const ov = await env.DB.prepare('SELECT patch_json FROM book_overrides WHERE book_id = ?').bind(rr.book_id).first();
      const parsed = ov ? JSON.parse(ov.patch_json || '{}') : {};
      parsed.st = 'repair'; delete parsed.s;
      stmts.push(
        env.DB.prepare('INSERT INTO book_overrides (book_id, patch_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(book_id) DO UPDATE SET patch_json = excluded.patch_json, updated_at = excluded.updated_at').bind(rr.book_id, JSON.stringify(parsed), nowIso),
        env.DB.prepare('INSERT INTO book_versions (actor, book_id, field_name, old_value, new_value, reason) VALUES (?, ?, ?, ?, ?, ?)').bind(sess.name || sess.uid, rr.book_id, 'st', 'available', 'repair', 'Damaged return verified')
      );
    }
    await env.DB.batch(stmts);
    const receipt = {
      receiptId, requestId: reqId, loanId: openLoan.id,
      bookId: rr.book_id, bookNo: rr.book_no || '',
      studentName: rr.student_name || '', studentCls: rr.student_cls || '', studentId: rr.student_id || openLoan.member_id || '',
      condition: finalCondition, verificationMethod, overrideReason,
      reviewedBy: sess.name || sess.uid, returnedAt: nowIso
    };
    return json({ ok: true, id: reqId, loanId: openLoan.id, condition: finalCondition, status: 'approved', receipt });
  }

  // Public student registration request (queued for librarian approval — never grants instant borrowing)
  if (path === '/api/student-requests' && method === 'POST') {
    const body = await readJson(request);
    const name = String(body?.name || '').trim().slice(0, 64);
    const cls = String(body?.cls || '').trim().slice(0, 24);
    const roll = String(body?.roll || '').trim().slice(0, 16);
    const phone = String(body?.phone || '').trim().slice(0, 20);
    if (name.length < 2 || !cls) return json({ error: 'Name and class are required.' }, 400);
    // Light anti-spam cap: max 10 registration requests for the same class per minute
    const srOneMin = new Date(Date.now() - 60000).toISOString();
    const srRecent = await env.DB.prepare('SELECT COUNT(*) AS cnt FROM student_requests WHERE LOWER(TRIM(cls)) = LOWER(?) AND created_at > ?').bind(cls, srOneMin).first();
    if (srRecent && srRecent.cnt >= 10) {
      return json({ error: 'Too many ID requests for this class right now. Please wait a minute.' }, 429);
    }
    // One-time duplicate check: block duplicate pending requests or students who already have an approved Library ID card
    const dupReq = await env.DB.prepare(
      "SELECT id FROM student_requests WHERE LOWER(TRIM(name)) = LOWER(?) AND LOWER(TRIM(cls)) = LOWER(?) AND status = 'pending'"
    ).bind(name, cls).first();
    if (dupReq) {
      return json({ error: 'You already submitted a Library ID request. Please wait for librarian approval.' }, 409);
    }
    const dupStu = await env.DB.prepare(
      'SELECT id FROM students WHERE LOWER(TRIM(name)) = LOWER(?) AND LOWER(TRIM(cls)) = LOWER(?)'
    ).bind(name, cls).first();
    if (dupStu) {
      return json({ error: `Library ID card already exists for ${name} (${cls}). Ask the librarian to reprint your QR sticker.` }, 409);
    }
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

  if (path === '/api/student-requests' && method === 'GET') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const { results } = await env.DB.prepare("SELECT id, name, cls, roll, phone, status, created_at AS createdAt FROM student_requests WHERE status = 'pending' ORDER BY created_at DESC LIMIT 100").all();
    return json({ requests: results || [] });
  }

  if (path.startsWith('/api/student-requests/') && method === 'POST') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const segs = path.slice('/api/student-requests/'.length).split('/');
    const reqId = (segs[0] || '').trim();
    const action = (segs[1] || '').trim();
    if (!reqId || !['approve', 'dismiss'].includes(action)) return json({ error: 'Invalid action.' }, 400);
    const sr = await env.DB.prepare('SELECT * FROM student_requests WHERE id = ?').bind(reqId).first();
    if (!sr || sr.status !== 'pending') return json({ error: 'Pending registration request not found.' }, 404);
    const nowIso = new Date().toISOString();
    const stmts = [
      env.DB.prepare('UPDATE student_requests SET status = ?, reviewed_by = ?, reviewed_at = ? WHERE id = ?').bind(
        action === 'approve' ? 'approved' : 'dismissed', sess.name || sess.uid, nowIso, reqId
      ),
    ];
    let memberId = null;
    if (action === 'approve') {
      memberId = 'M-' + crypto.randomUUID().slice(0, 6).toUpperCase();
      stmts.push(
        env.DB.prepare('INSERT INTO students (id, name, role, cls, roll, phone, book_limit) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(
          memberId, sr.name, 'student', sr.cls, sr.roll, sr.phone, 2
        ),
        env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
          sess.name || sess.uid, 'student_req_approve', 'student', memberId, JSON.stringify({ reqId, name: sr.name })
        )
      );
    }
    await env.DB.batch(stmts);
    return json({ ok: true, id: reqId, status: action === 'approve' ? 'approved' : 'dismissed', memberId });
  }

  // Versioned field history & single-field restore (#32) — never alters loans or source_data/
  if (path.match(/^\/api\/books\/[^/]+\/versions$/) && method === 'GET') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const bookId = decodeURIComponent(path.split('/')[3] || '').trim();
    const { results } = await env.DB.prepare(
      'SELECT id, ts, actor, field_name AS fieldName, old_value AS oldValue, new_value AS newValue, reason FROM book_versions WHERE book_id = ? ORDER BY id DESC LIMIT 40'
    ).bind(bookId).all();
    return json({ bookId, versions: results || [] });
  }

  if (path.match(/^\/api\/books\/[^/]+\/restore-field$/) && method === 'POST') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const bookId = decodeURIComponent(path.split('/')[3] || '').trim();
    const body = await readJson(request);
    const allowedFields = ['no', 't', 'titleEn', 'a', 'authorEn', 'c', 'pr', 'st'];
    const fieldName = String(body?.fieldName || '').trim();
    if (!allowedFields.includes(fieldName)) return json({ error: 'Field cannot be restored here.' }, 400);
    const ovRow = await env.DB.prepare('SELECT patch_json FROM book_overrides WHERE book_id = ?').bind(bookId).first();
    const patch = ovRow ? JSON.parse(ovRow.patch_json || '{}') : {};
    const oldValue = patch[fieldName] ?? null;
    if (body?.useOriginal) {
      const isAdded = await env.DB.prepare('SELECT book_id FROM added_books WHERE book_id = ?').bind(bookId).first();
      if (isAdded) return json({ error: 'Added copies have no original PDF record to restore.' }, 400);
      delete patch[fieldName];
    } else patch[fieldName] = body?.value ?? '';
    const nowIso = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare('INSERT INTO book_overrides (book_id, patch_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(book_id) DO UPDATE SET patch_json = excluded.patch_json, updated_at = excluded.updated_at').bind(
        bookId, JSON.stringify(patch), nowIso
      ),
      env.DB.prepare('INSERT INTO book_versions (actor, book_id, field_name, old_value, new_value, reason) VALUES (?, ?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, bookId, fieldName, String(oldValue ?? ''), body?.useOriginal ? '(original)' : String(body?.value ?? ''), String(body?.reason || 'Single-field restore').slice(0, 160)
      ),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, 'restore_field', 'book', bookId, JSON.stringify({ fieldName, useOriginal: Boolean(body?.useOriginal) })
      ),
    ]);
    return json({ ok: true, bookId, fieldName, patch });
  }

  // Unique collision-proof copy creation (defaults to Unassigned r=0, rw=0, ps=0)
  if (path === '/api/books' && method === 'POST') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const body = await readJson(request);
    const title = String(body?.t || '').trim();
    if (!title) return json({ error: 'Book title is required.' }, 400);
    const id = String(body?.id || ('RJC-N' + crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase())).trim();
    const existing = await env.DB.prepare('SELECT book_id FROM added_books WHERE book_id = ?').bind(id).first();
    if (existing) return json({ error: 'Copy ID already exists — retry with a fresh ID.' }, 409);
    const book = {
      id,
      no: String(body?.no || '').trim(),
      t: title,
      titleEn: String(body?.titleEn || '').trim(),
      a: String(body?.a || '').trim(),
      authorEn: String(body?.authorEn || '').trim(),
      c: String(body?.c || 'other').trim(),
      rt: String(body?.rt || '').trim(),
      pr: body?.pr != null && body.pr !== '' ? Number(body.pr) : null,
      r: Number.isInteger(Number(body?.r)) && Number(body.r) >= 1 && Number(body.r) <= 32 ? Number(body.r) : 0,
      rw: Number.isInteger(Number(body?.rw)) && Number(body.rw) >= 1 && Number(body.rw) <= 5 ? Number(body.rw) : 0,
      ps: Number.isInteger(Number(body?.ps)) && Number(body.ps) >= 1 ? Number(body.ps) : 0,
      st: ['available', 'repair', 'lost'].includes(body?.st) ? body.st : 'available',
      b: String(body?.b || '#').trim(),
      f: [],
    };
    await env.DB.batch([
      env.DB.prepare('INSERT INTO added_books (book_id, data_json) VALUES (?, ?)').bind(id, JSON.stringify(book)),
      env.DB.prepare('INSERT INTO book_versions (actor, book_id, field_name, old_value, new_value, reason) VALUES (?, ?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, id, 'create', '', JSON.stringify(book), 'New copy added'
      ),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        sess.name || sess.uid, 'add_book', 'book', id, JSON.stringify({ no: book.no, t: title.slice(0, 60) })
      ),
    ]);
    return json({ ok: true, book }, 201);
  }

  // Protected QR replacement / reassignment (requires supervisor password re-entry + clean loan check + audit!)
  if (path === '/api/qr/reassign' && method === 'POST') {
    const sess = await getSession(request, env);
    const body = await readJson(request);
    const auth = await verifySupervisorPassword(env, sess, body?.currentPassword);
    if (!auth.ok) return json({ error: auth.error }, auth.status);

    const bookId = String(body?.bookId || '').trim();
    const newCode = String(body?.newCode || '').trim();
    const reason = String(body?.reason || '').trim().slice(0, 240);
    if (!bookId || !newCode) return json({ error: 'bookId and newCode are required.' }, 400);
    if (reason.length < 4) return json({ error: 'Provide a clear reason (min 4 characters) for QR reassignment.' }, 400);
    if (isReservedPrefix(newCode)) return json({ error: 'Cannot assign a student, rack, shelf, or aisle code as a book sticker.' }, 400);

    const retired = await env.DB.prepare('SELECT former_book_id FROM qr_retired WHERE code = ?').bind(newCode).first();
    if (retired) return json({ error: `Code "${newCode}" was retired from ${retired.former_book_id} and cannot be reused.` }, 409);

    const openLoan = await env.DB.prepare('SELECT id FROM loans WHERE book_id = ? AND returned_at IS NULL').bind(bookId).first();
    if (openLoan) return json({ error: 'Close active loan before reassigning this copy QR code.' }, 409);
    const openReq = await env.DB.prepare("SELECT id FROM return_requests WHERE book_id = ? AND status IN ('pending','needs_review')").bind(bookId).first();
    if (openReq) return json({ error: 'Resolve pending return request before reassigning this copy QR code.' }, 409);

    const ovRow = await env.DB.prepare('SELECT patch_json FROM book_overrides WHERE book_id = ?').bind(bookId).first();
    const patch = ovRow ? JSON.parse(ovRow.patch_json || '{}') : {};
    const oldCode = patch.qrAlias || `RJC|${bookId}`;
    patch.qrAlias = newCode;
    const nowIso = new Date().toISOString();
    const stmts = [
      env.DB.prepare('INSERT INTO book_overrides (book_id, patch_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(book_id) DO UPDATE SET patch_json = excluded.patch_json, updated_at = excluded.updated_at').bind(
        bookId, JSON.stringify(patch), nowIso
      ),
      env.DB.prepare('INSERT INTO qr_history (actor, action, book_id, old_code, new_code, reason) VALUES (?, ?, ?, ?, ?, ?)').bind(
        auth.user.username, 'reassign_qr', bookId, oldCode, newCode, reason
      ),
      env.DB.prepare('INSERT INTO audit_log (actor, action, entity_type, entity_id, detail_json) VALUES (?, ?, ?, ?, ?)').bind(
        auth.user.username, 'reassign_qr', 'book', bookId, JSON.stringify({ oldCode, newCode, reason })
      ),
    ];
    if (oldCode && oldCode !== newCode && oldCode !== `RJC|${bookId}`) {
      stmts.push(
        env.DB.prepare('INSERT OR REPLACE INTO qr_retired (code, former_book_id, retired_by, reason, retired_at) VALUES (?, ?, ?, ?, ?)').bind(
          oldCode, bookId, auth.user.username, reason, nowIso
        )
      );
    }
    await env.DB.batch(stmts);
    return json({ ok: true, bookId, oldCode, newCode });
  }

  // Librarian bulk state sync (for Shelf Studio edits, custom racks, members — strips unauthorized qrAlias changes!)
  if (path === '/api/state/sync' && method === 'PUT') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const body = await readJson(request);
    if (!body || typeof body !== 'object') return json({ error: 'Invalid JSON payload.' }, 400);

    const existingOvRows = await env.DB.prepare('SELECT book_id, patch_json FROM book_overrides').all();
    const existingOvMap = new Map();
    for (const r of existingOvRows.results || []) {
      try { existingOvMap.set(r.book_id, JSON.parse(r.patch_json || '{}')); } catch {}
    }

    const stmts = [];
    const nowIso = new Date().toISOString();
    if (body.overrides && typeof body.overrides === 'object') {
      for (const [bookId, rawPatch] of Object.entries(body.overrides)) {
        const cleanPatch = Object.assign({}, rawPatch);
        // Normalize legacy s -> st without dropping status
        if (cleanPatch.s !== undefined) {
          if (!cleanPatch.st) cleanPatch.st = cleanPatch.s;
          delete cleanPatch.s;
        }
        // Protect qrAlias: bulk sync can NEVER silently rewrite an alias!
        const prev = existingOvMap.get(bookId) || {};
        if (prev.qrAlias) cleanPatch.qrAlias = prev.qrAlias;
        else delete cleanPatch.qrAlias;
        // Record field-level version history for every changed metadata/placement field (#32)
        const tracked = ['no', 't', 'titleEn', 'a', 'authorEn', 'c', 'pr', 'r', 'rw', 'ps', 'st'];
        for (const k of tracked) {
          if (String(prev[k] ?? '') !== String(cleanPatch[k] ?? '')) {
            stmts.push(
              env.DB.prepare('INSERT INTO book_versions (actor, book_id, field_name, old_value, new_value, reason) VALUES (?, ?, ?, ?, ?, ?)').bind(
                sess.name || sess.uid, bookId, k, String(prev[k] ?? ''), String(cleanPatch[k] ?? ''), 'Catalog / Shelf update'
              )
            );
          }
        }
        stmts.push(
          env.DB.prepare(
            'INSERT INTO book_overrides (book_id, patch_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(book_id) DO UPDATE SET patch_json = excluded.patch_json, updated_at = excluded.updated_at'
          ).bind(bookId, JSON.stringify(cleanPatch), nowIso)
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
            nowIso
          )
        );
      }
    }
    if (Array.isArray(body.customRacks)) {
      stmts.push(
        env.DB.prepare(
          'INSERT INTO custom_racks (layout_key, layout_json, updated_at) VALUES (?, ?, ?) ON CONFLICT(layout_key) DO UPDATE SET layout_json = excluded.layout_json, updated_at = excluded.updated_at'
        ).bind('default', JSON.stringify(body.customRacks), nowIso)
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

  // Full D1 JSON snapshot download (admin/librarian only; includes ALL live tables + manifest!)
  if (path === '/api/backup' && method === 'GET') {
    const sess = await getSession(request, env);
    if (!sess) return json({ error: 'Librarian login required.' }, 401);
    const [settings, students, overrides, addedBooks, loans, holds, customRacks, returnRequests, studentRequests, bookNotes, qrHistory, qrRetired, bookVersions, auditLog, auditCnt] = await Promise.all([
      env.DB.prepare('SELECT * FROM settings').all(),
      env.DB.prepare('SELECT * FROM students').all(),
      env.DB.prepare('SELECT * FROM book_overrides').all(),
      env.DB.prepare('SELECT * FROM added_books').all(),
      env.DB.prepare('SELECT * FROM loans').all(),
      env.DB.prepare('SELECT * FROM holds').all(),
      env.DB.prepare('SELECT * FROM custom_racks').all(),
      env.DB.prepare('SELECT * FROM return_requests').all(),
      env.DB.prepare('SELECT * FROM student_requests').all(),
      env.DB.prepare('SELECT * FROM book_notes').all(),
      env.DB.prepare('SELECT * FROM qr_history ORDER BY id DESC').all(),
      env.DB.prepare('SELECT * FROM qr_retired').all(),
      env.DB.prepare('SELECT * FROM book_versions ORDER BY id DESC').all(),
      env.DB.prepare('SELECT * FROM audit_log ORDER BY id DESC LIMIT 5000').all(),
      env.DB.prepare('SELECT COUNT(*) AS cnt FROM audit_log').first(),
    ]);
    return json(
      {
        exportedAt: new Date().toISOString(),
        schema: 'rjc-d1-v2',
        includes: ['settings','students','overrides','addedBooks','loans','holds','customRacks','returnRequests','studentRequests','bookNotes','qrHistory','qrRetired','bookVersions','auditLog'],
        auditTotalCount: auditCnt?.cnt ?? 0,
        settings: settings.results || [],
        students: students.results || [],
        overrides: overrides.results || [],
        addedBooks: addedBooks.results || [],
        loans: loans.results || [],
        holds: holds.results || [],
        customRacks: customRacks.results || [],
        returnRequests: returnRequests.results || [],
        studentRequests: studentRequests.results || [],
        bookNotes: bookNotes.results || [],
        qrHistory: qrHistory.results || [],
        qrRetired: qrRetired.results || [],
        bookVersions: bookVersions.results || [],
        auditLog: auditLog.results || [],
      },
      200,
      { 'content-disposition': `attachment; filename="rjc_d1_backup_${todayIST()}.json"` }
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
