-- AIRLINK Track — Cloudflare D1 schema
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS packages (
  id                  TEXT PRIMARY KEY,
  tracking_number     TEXT NOT NULL UNIQUE,
  carrier_name        TEXT NOT NULL DEFAULT 'AIRLINK',
  carrier_code        TEXT NOT NULL DEFAULT 'AI',
  carrier_color       TEXT NOT NULL DEFAULT '#0a2138',
  carrier_text_color  TEXT NOT NULL DEFAULT '#ffffff',
  status              TEXT NOT NULL DEFAULT 'Order Placed',
  status_label        TEXT,
  status_description  TEXT,
  current_location    TEXT,
  last_location       TEXT,
  departure_location  TEXT,
  departure_country   TEXT,
  departure_date      TEXT,
  destination_location TEXT,
  destination_country TEXT,
  estimated_delivery  TEXT,
  weight              TEXT,
  service             TEXT DEFAULT 'Door to Door',
  description         TEXT,
  notes               TEXT,
  departure_lat       REAL,
  departure_lng       REAL,
  arrival_lat         REAL,
  arrival_lng         REAL,
  photos              TEXT DEFAULT '[]',
  is_admin_managed    INTEGER NOT NULL DEFAULT 1,
  status_set_by_admin INTEGER NOT NULL DEFAULT 1,
  registered_at       TEXT NOT NULL,
  updated_at          TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_packages_tracking ON packages(tracking_number);
CREATE INDEX IF NOT EXISTS idx_packages_status ON packages(status);
CREATE INDEX IF NOT EXISTS idx_packages_registered ON packages(registered_at DESC);

CREATE TABLE IF NOT EXISTS package_events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  package_id  TEXT NOT NULL REFERENCES packages(id) ON DELETE CASCADE,
  status      TEXT NOT NULL,
  label       TEXT NOT NULL,
  description TEXT,
  location    TEXT,
  lat         REAL,
  lng         REAL,
  occurred_at TEXT NOT NULL,
  created_at  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_events_package ON package_events(package_id, occurred_at);

CREATE TABLE IF NOT EXISTS contact_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  subject    TEXT,
  message    TEXT NOT NULL,
  created_at TEXT NOT NULL,
  is_read    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS notifications (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  tracking_number TEXT NOT NULL,
  email           TEXT,
  phone           TEXT,
  created_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

-- Admin password (PBKDF2-SHA256). Change it from Admin → Settings.
INSERT OR IGNORE INTO settings (key, value) VALUES
  ('admin_password', 'pbkdf2$100000$718c9f15f764fef99034026d78e1c8ce$ecc1a0d9ebad0f9daa7c06a31d8181b52e95fde13d9ce90511de618e0d6a6131');

-- Demo shipment so tracking can be tested immediately. Delete it from the admin panel.
INSERT OR IGNORE INTO packages (
  id, tracking_number, carrier_name, carrier_code, status, status_label, status_description,
  current_location, last_location, departure_location, departure_country, departure_date,
  destination_location, destination_country, estimated_delivery, weight, service, description,
  departure_lat, departure_lng, arrival_lat, arrival_lng, photos, registered_at, updated_at
) VALUES (
  'pkg_demo_airlink0001', 'AL1000000001', 'AIRLINK', 'AI', 'Shipped', 'In Transit',
  'Your parcel has departed on a scheduled air-cargo flight to its destination country.',
  'Dubai, UAE — DXB Hub', 'Dubai, UAE — DXB Hub', 'Dubai, UAE', 'United Arab Emirates', '2026-12-05',
  'London, United Kingdom', 'United Kingdom', '2026-12-12', '4.2 kg', 'Door to Door', 'Demo shipment',
  25.2532, 55.3657, 51.4700, -0.4543, '[]', '2026-12-05T08:20:00.000Z', '2026-12-08T10:00:00.000Z'
);

INSERT INTO package_events (package_id, status, label, description, location, lat, lng, occurred_at, created_at)
SELECT 'pkg_demo_airlink0001', 'Order Placed', 'Order Placed', 'Your package is received, inspected and registered into the Airlink network.', 'Dubai, UAE', 25.2532, 55.3657, '2026-12-05T08:20:00.000Z', '2026-12-05T08:20:00.000Z'
WHERE NOT EXISTS (SELECT 1 FROM package_events WHERE package_id = 'pkg_demo_airlink0001');

INSERT INTO package_events (package_id, status, label, description, location, lat, lng, occurred_at, created_at)
SELECT 'pkg_demo_airlink0001', 'Shipped', 'Shipped', 'Your parcel departs on a scheduled air-cargo flight to its destination country.', 'Dubai, UAE — DXB Hub', 25.2532, 55.3657, '2026-12-07T19:40:00.000Z', '2026-12-07T19:40:00.000Z'
WHERE (SELECT COUNT(*) FROM package_events WHERE package_id = 'pkg_demo_airlink0001') < 2;
