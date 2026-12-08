import { Hono } from 'hono';

const app = new Hono().basePath('/api');

const STATUSES = ['Order Placed', 'Shipped', 'Arrived', 'Out for Delivery', 'Delivered'];

/* ---------------- crypto helpers ---------------- */
const enc = new TextEncoder();

function toHex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
function fromHex(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}
async function sha256(text) {
  return toHex(await crypto.subtle.digest('SHA-256', enc.encode(text)));
}
async function pbkdf2(password, saltHex, iterations) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: fromHex(saltHex), iterations, hash: 'SHA-256' },
    key,
    256
  );
  return toHex(bits);
}
async function hashPassword(password) {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const iterations = 100000;
  return `pbkdf2$${iterations}$${salt}$${await pbkdf2(password, salt, iterations)}`;
}
async function verifyPassword(password, stored) {
  const [scheme, iter, salt, hash] = String(stored || '').split('$');
  if (scheme !== 'pbkdf2' || !salt || !hash) return false;
  const calc = await pbkdf2(password, salt, Number(iter) || 100000);
  if (calc.length !== hash.length) return false;
  let diff = 0;
  for (let i = 0; i < calc.length; i++) diff |= calc.charCodeAt(i) ^ hash.charCodeAt(i);
  return diff === 0;
}

/* ---------------- db helpers ---------------- */
const now = () => new Date().toISOString();
const uid = (prefix = 'pkg') => `${prefix}_${toHex(crypto.getRandomValues(new Uint8Array(8)))}`;

async function getSetting(env, key) {
  const row = await env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first();
  return row ? row.value : null;
}
async function setSetting(env, key, value) {
  await env.DB.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  ).bind(key, value).run();
}

async function requireAuth(c, next) {
  const header = c.req.header('Authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return c.json({ error: 'Unauthorized' }, 401);
  const row = await c.env.DB.prepare(
    'SELECT token_hash FROM admin_sessions WHERE token_hash = ? AND expires_at > ?'
  ).bind(await sha256(token), now()).first();
  if (!row) return c.json({ error: 'Unauthorized' }, 401);
  await next();
}

function shapePackage(row, events = []) {
  if (!row) return null;
  let photos = [];
  try { photos = JSON.parse(row.photos || '[]'); } catch { photos = []; }
  return {
    id: row.id,
    trackingNumber: row.tracking_number,
    carrier: {
      name: row.carrier_name,
      code: row.carrier_code,
      bgColor: row.carrier_color,
      textColor: row.carrier_text_color,
    },
    status: row.status,
    statusLabel: row.status_label || row.status,
    statusDescription: row.status_description || '',
    currentLocation: row.current_location || '',
    lastLocation: row.last_location || '',
    departureLocation: row.departure_location || '',
    departureCountry: row.departure_country || '',
    departureDate: row.departure_date || '',
    destinationLocation: row.destination_location || '',
    destinationCountry: row.destination_country || '',
    estimatedDelivery: row.estimated_delivery || '',
    weight: row.weight || '',
    service: row.service || '',
    description: row.description || '',
    notes: row.notes || '',
    departureCoords:
      row.departure_lat != null && row.departure_lng != null
        ? { lat: row.departure_lat, lng: row.departure_lng }
        : null,
    arrivalCoords:
      row.arrival_lat != null && row.arrival_lng != null ? { lat: row.arrival_lat, lng: row.arrival_lng } : null,
    photos,
    isAdminManaged: !!row.is_admin_managed,
    registeredAt: row.registered_at,
    updatedAt: row.updated_at,
    events: events.map((e) => ({
      id: e.id,
      status: e.status,
      label: e.label,
      description: e.description || '',
      location: e.location || '',
      lat: e.lat,
      lng: e.lng,
      occurredAt: e.occurred_at,
    })),
  };
}

const normalize = (value) => String(value || '').trim().toUpperCase().replace(/\s+/g, '');

/* ---------------- public ---------------- */
app.get('/health', (c) => c.json({ ok: true, time: now() }));

app.get('/track', async (c) => {
  const number = normalize(c.req.query('number'));
  if (!number) return c.json({ error: 'Tracking number is required' }, 400);
  const row = await c.env.DB.prepare('SELECT * FROM packages WHERE tracking_number = ?').bind(number).first();
  if (!row) return c.json({ found: false, trackingNumber: number }, 404);
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM package_events WHERE package_id = ? ORDER BY occurred_at DESC'
  ).bind(row.id).all();
  return c.json({ found: true, package: shapePackage(row, results) });
});

app.post('/track/batch', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const numbers = Array.isArray(body.numbers) ? body.numbers.slice(0, 25).map(normalize).filter(Boolean) : [];
  if (!numbers.length) return c.json({ error: 'Provide at least one tracking number' }, 400);
  const results = [];
  for (const number of numbers) {
    const row = await c.env.DB.prepare('SELECT * FROM packages WHERE tracking_number = ?').bind(number).first();
    results.push(row ? { found: true, package: shapePackage(row) } : { found: false, trackingNumber: number });
  }
  return c.json({ results });
});

app.post('/notify', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const number = normalize(body.trackingNumber);
  if (!number || (!body.email && !body.phone)) return c.json({ error: 'Email or phone is required' }, 400);
  await c.env.DB.prepare(
    'INSERT INTO notifications (tracking_number, email, phone, created_at) VALUES (?, ?, ?, ?)'
  ).bind(number, body.email || null, body.phone || null, now()).run();
  return c.json({ ok: true });
});

app.post('/contact', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const message = String(body.message || '').trim();
  if (!name || !email || !message) return c.json({ error: 'Name, email and message are required' }, 400);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return c.json({ error: 'Enter a valid email address' }, 400);
  await c.env.DB.prepare(
    'INSERT INTO contact_messages (name, email, subject, message, created_at) VALUES (?, ?, ?, ?, ?)'
  ).bind(name, email, String(body.subject || '').slice(0, 200), message.slice(0, 5000), now()).run();
  return c.json({ ok: true });
});

/* ---------------- admin auth ---------------- */
app.post('/admin/login', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const password = String(body.password || '');
  if (!password) return c.json({ error: 'Password is required' }, 400);
  const stored = (await getSetting(c.env, 'admin_password')) || c.env.ADMIN_PASSWORD_HASH;
  if (!stored || !(await verifyPassword(password, stored))) {
    await new Promise((r) => setTimeout(r, 450));
    return c.json({ error: 'Incorrect password' }, 401);
  }
  const token = toHex(crypto.getRandomValues(new Uint8Array(32)));
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
  await c.env.DB.prepare('INSERT INTO admin_sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)')
    .bind(await sha256(token), now(), expiresAt)
    .run();
  await c.env.DB.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').bind(now()).run();
  return c.json({ ok: true, token, expiresAt });
});

app.post('/admin/logout', requireAuth, async (c) => {
  const token = (c.req.header('Authorization') || '').slice(7);
  await c.env.DB.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').bind(await sha256(token)).run();
  return c.json({ ok: true });
});

app.get('/admin/session', requireAuth, (c) => c.json({ ok: true }));

app.post('/admin/password', requireAuth, async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const current = String(body.currentPassword || '');
  const next = String(body.newPassword || '');
  if (next.length < 8) return c.json({ error: 'New password must be at least 8 characters' }, 400);
  const stored = await getSetting(c.env, 'admin_password');
  if (!(await verifyPassword(current, stored))) return c.json({ error: 'Current password is incorrect' }, 401);
  await setSetting(c.env, 'admin_password', await hashPassword(next));
  await c.env.DB.prepare('DELETE FROM admin_sessions').run();
  return c.json({ ok: true });
});

/* ---------------- admin data ---------------- */
app.get('/admin/stats', requireAuth, async (c) => {
  const one = async (sql, ...args) => (await c.env.DB.prepare(sql).bind(...args).first())?.n ?? 0;
  return c.json({
    packages: await one('SELECT COUNT(*) AS n FROM packages'),
    inTransit: await one("SELECT COUNT(*) AS n FROM packages WHERE status NOT IN ('Delivered')"),
    delivered: await one("SELECT COUNT(*) AS n FROM packages WHERE status = 'Delivered'"),
    messages: await one('SELECT COUNT(*) AS n FROM contact_messages WHERE is_read = 0'),
    last7Days: await one('SELECT COUNT(*) AS n FROM packages WHERE registered_at >= ?', new Date(Date.now() - 7 * 864e5).toISOString()),
  });
});

app.get('/admin/packages', requireAuth, async (c) => {
  const q = String(c.req.query('q') || '').trim();
  const like = `%${q.toUpperCase()}%`;
  const sql = q
    ? `SELECT * FROM packages WHERE UPPER(tracking_number) LIKE ? OR UPPER(COALESCE(destination_location,'')) LIKE ? OR UPPER(COALESCE(current_location,'')) LIKE ? ORDER BY registered_at DESC LIMIT 200`
    : 'SELECT * FROM packages ORDER BY registered_at DESC LIMIT 200';
  const stmt = c.env.DB.prepare(sql);
  const { results } = q ? await stmt.bind(like, like, like).all() : await stmt.all();
  return c.json({ packages: results.map((r) => shapePackage(r)) });
});

app.get('/admin/packages/:id', requireAuth, async (c) => {
  const row = await c.env.DB.prepare('SELECT * FROM packages WHERE id = ?').bind(c.req.param('id')).first();
  if (!row) return c.json({ error: 'Package not found' }, 404);
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM package_events WHERE package_id = ? ORDER BY occurred_at DESC'
  ).bind(row.id).all();
  return c.json({ package: shapePackage(row, results) });
});

async function nextTrackingNumber(env) {
  for (let i = 0; i < 8; i++) {
    const n = `AL${Math.floor(1000000000 + Math.random() * 8999999999)}`;
    const exists = await env.DB.prepare('SELECT 1 FROM packages WHERE tracking_number = ?').bind(n).first();
    if (!exists) return n;
  }
  return `AL${Date.now()}`;
}

app.post('/admin/packages', requireAuth, async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const trackingNumber = normalize(b.trackingNumber) || (await nextTrackingNumber(c.env));
  const exists = await c.env.DB.prepare('SELECT 1 FROM packages WHERE tracking_number = ?').bind(trackingNumber).first();
  if (exists) return c.json({ error: 'That tracking number already exists' }, 409);
  const id = uid();
  const ts = now();
  const status = STATUSES.includes(b.status) ? b.status : 'Order Placed';
  await c.env.DB.prepare(
    `INSERT INTO packages (id, tracking_number, carrier_name, carrier_code, carrier_color, carrier_text_color,
      status, status_label, status_description, current_location, last_location, departure_location, departure_country,
      departure_date, destination_location, destination_country, estimated_delivery, weight, service, description, notes,
      departure_lat, departure_lng, arrival_lat, arrival_lng, photos, registered_at, updated_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
  ).bind(
    id, trackingNumber,
    b.carrierName || 'AIRLINK', b.carrierCode || 'AI', b.carrierColor || '#0a2138', b.carrierTextColor || '#ffffff',
    status, b.statusLabel || status, b.statusDescription || '',
    b.currentLocation || '', b.currentLocation || '',
    b.departureLocation || '', b.departureCountry || '', b.departureDate || '',
    b.destinationLocation || '', b.destinationCountry || '', b.estimatedDelivery || '',
    b.weight || '', b.service || 'Door to Door', b.description || '', b.notes || '',
    b.departureLat ?? null, b.departureLng ?? null, b.arrivalLat ?? null, b.arrivalLng ?? null,
    JSON.stringify(Array.isArray(b.photos) ? b.photos : []), ts, ts
  ).run();
  await c.env.DB.prepare(
    `INSERT INTO package_events (package_id, status, label, description, location, lat, lng, occurred_at, created_at)
     VALUES (?,?,?,?,?,?,?,?,?)`
  ).bind(id, status, b.statusLabel || status, b.statusDescription || 'Shipment registered in the Airlink network.', b.currentLocation || b.departureLocation || '', b.departureLat ?? null, b.departureLng ?? null, ts, ts).run();
  const row = await c.env.DB.prepare('SELECT * FROM packages WHERE id = ?').bind(id).first();
  return c.json({ ok: true, package: shapePackage(row) }, 201);
});

app.put('/admin/packages/:id', requireAuth, async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = c.req.param('id');
  const row = await c.env.DB.prepare('SELECT * FROM packages WHERE id = ?').bind(id).first();
  if (!row) return c.json({ error: 'Package not found' }, 404);
  const status = STATUSES.includes(b.status) ? b.status : row.status;
  const fields = {
    tracking_number: normalize(b.trackingNumber) || row.tracking_number,
    carrier_name: b.carrierName ?? row.carrier_name,
    carrier_code: b.carrierCode ?? row.carrier_code,
    carrier_color: b.carrierColor ?? row.carrier_color,
    carrier_text_color: b.carrierTextColor ?? row.carrier_text_color,
    status,
    status_label: b.statusLabel ?? row.status_label,
    status_description: b.statusDescription ?? row.status_description,
    current_location: b.currentLocation ?? row.current_location,
    last_location: b.currentLocation ?? row.last_location,
    departure_location: b.departureLocation ?? row.departure_location,
    departure_country: b.departureCountry ?? row.departure_country,
    departure_date: b.departureDate ?? row.departure_date,
    destination_location: b.destinationLocation ?? row.destination_location,
    destination_country: b.destinationCountry ?? row.destination_country,
    estimated_delivery: b.estimatedDelivery ?? row.estimated_delivery,
    weight: b.weight ?? row.weight,
    service: b.service ?? row.service,
    description: b.description ?? row.description,
    notes: b.notes ?? row.notes,
    departure_lat: b.departureLat ?? row.departure_lat,
    departure_lng: b.departureLng ?? row.departure_lng,
    arrival_lat: b.arrivalLat ?? row.arrival_lat,
    arrival_lng: b.arrivalLng ?? row.arrival_lng,
    photos: b.photos ? JSON.stringify(b.photos) : row.photos,
    updated_at: now(),
  };
  await c.env.DB.prepare(
    `UPDATE packages SET tracking_number=?, carrier_name=?, carrier_code=?, carrier_color=?, carrier_text_color=?,
      status=?, status_label=?, status_description=?, current_location=?, last_location=?, departure_location=?,
      departure_country=?, departure_date=?, destination_location=?, destination_country=?, estimated_delivery=?,
      weight=?, service=?, description=?, notes=?, departure_lat=?, departure_lng=?, arrival_lat=?, arrival_lng=?,
      photos=?, updated_at=? WHERE id=?`
  ).bind(
    fields.tracking_number, fields.carrier_name, fields.carrier_code, fields.carrier_color, fields.carrier_text_color,
    fields.status, fields.status_label, fields.status_description, fields.current_location, fields.last_location,
    fields.departure_location, fields.departure_country, fields.departure_date, fields.destination_location,
    fields.destination_country, fields.estimated_delivery, fields.weight, fields.service, fields.description,
    fields.notes, fields.departure_lat, fields.departure_lng, fields.arrival_lat, fields.arrival_lng,
    fields.photos, fields.updated_at, id
  ).run();
  if (status !== row.status) {
    const ts = now();
    await c.env.DB.prepare(
      `INSERT INTO package_events (package_id, status, label, description, location, lat, lng, occurred_at, created_at)
       VALUES (?,?,?,?,?,?,?,?,?)`
    ).bind(id, status, fields.status_label || status, fields.status_description || '', fields.current_location || '', fields.departure_lat ?? null, fields.departure_lng ?? null, ts, ts).run();
  }
  const updated = await c.env.DB.prepare('SELECT * FROM packages WHERE id = ?').bind(id).first();
  return c.json({ ok: true, package: shapePackage(updated) });
});

app.delete('/admin/packages/:id', requireAuth, async (c) => {
  const id = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM package_events WHERE package_id = ?').bind(id).run();
  const res = await c.env.DB.prepare('DELETE FROM packages WHERE id = ?').bind(id).run();
  if (!res.meta.changes) return c.json({ error: 'Package not found' }, 404);
  return c.json({ ok: true });
});

app.post('/admin/packages/:id/events', requireAuth, async (c) => {
  const b = await c.req.json().catch(() => ({}));
  const id = c.req.param('id');
  const row = await c.env.DB.prepare('SELECT * FROM packages WHERE id = ?').bind(id).first();
  if (!row) return c.json({ error: 'Package not found' }, 404);
  const ts = b.occurredAt ? new Date(b.occurredAt).toISOString() : now();
  const status = STATUSES.includes(b.status) ? b.status : row.status;
  await c.env.DB.prepare(
    `INSERT INTO package_events (package_id, status, label, description, location, lat, lng, occurred_at, created_at)
     VALUES (?,?,?,?,?,?,?,?,?)`
  ).bind(id, status, b.label || status, b.description || '', b.location || '', b.lat ?? null, b.lng ?? null, ts, now()).run();
  await c.env.DB.prepare(
    'UPDATE packages SET status=?, status_label=?, status_description=?, current_location=?, last_location=?, updated_at=? WHERE id=?'
  ).bind(status, b.label || status, b.description ?? row.status_description, b.location || row.current_location, b.location || row.last_location, now(), id).run();
  return c.json({ ok: true }, 201);
});

app.delete('/admin/events/:id', requireAuth, async (c) => {
  await c.env.DB.prepare('DELETE FROM package_events WHERE id = ?').bind(c.req.param('id')).run();
  return c.json({ ok: true });
});

app.get('/admin/messages', requireAuth, async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200').all();
  return c.json({ messages: results });
});

app.post('/admin/messages/:id/read', requireAuth, async (c) => {
  await c.env.DB.prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?').bind(c.req.param('id')).run();
  return c.json({ ok: true });
});

app.delete('/admin/messages/:id', requireAuth, async (c) => {
  await c.env.DB.prepare('DELETE FROM contact_messages WHERE id = ?').bind(c.req.param('id')).run();
  return c.json({ ok: true });
});

app.all('*', (c) => c.json({ error: 'Not found' }, 404));

// Cloudflare Pages catch-all: every method under /api
export const onRequest = (context) => app.fetch(context.request, context.env, context.ctx);
