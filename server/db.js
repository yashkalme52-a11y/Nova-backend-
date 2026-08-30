const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../database.sqlite');
const db = new sqlite3.Database(dbPath);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

async function initDb() {
  await run(`PRAGMA foreign_keys = ON;`);

  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      is_premium INTEGER DEFAULT 0,
      family_group_id TEXT DEFAULT NULL,
      created_at TEXT NOT NULL
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS shopping_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      quantity TEXT DEFAULT '1',
      category TEXT DEFAULT 'Groceries',
      purchased INTEGER DEFAULT 0,
      is_shared INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS things (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      location TEXT NOT NULL,
      notes TEXT DEFAULT '',
      photo_url TEXT DEFAULT NULL,
      is_shared INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT DEFAULT '09:00',
      completed INTEGER DEFAULT 0,
      snoozed_until TEXT DEFAULT NULL,
      recurring TEXT DEFAULT 'none',
      priority TEXT DEFAULT 'normal',
      is_shared INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS settings (
      user_id TEXT PRIMARY KEY,
      language TEXT DEFAULT 'en',
      theme TEXT DEFAULT 'dark',
      currency TEXT DEFAULT 'USD',
      time_format TEXT DEFAULT '12h',
      timezone TEXT DEFAULT 'UTC',
      first_day_of_week TEXT DEFAULT 'monday',
      voice_alerts INTEGER DEFAULT 1,
      notification_sound INTEGER DEFAULT 1,
      voice_language TEXT DEFAULT 'en-US',
      voice_speed REAL DEFAULT 1.0,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  // Safely add missing columns to settings table for existing databases
  try { await run(`ALTER TABLE settings ADD COLUMN voice_alerts INTEGER DEFAULT 1`); } catch (e) {}
  try { await run(`ALTER TABLE settings ADD COLUMN notification_sound INTEGER DEFAULT 1`); } catch (e) {}
  try { await run(`ALTER TABLE settings ADD COLUMN voice_language TEXT DEFAULT 'en-US'`); } catch (e) {}
  try { await run(`ALTER TABLE settings ADD COLUMN voice_speed REAL DEFAULT 1.0`); } catch (e) {}

  await run(`
    CREATE TABLE IF NOT EXISTS family_groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      invite_code TEXT UNIQUE NOT NULL,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS family_members (
      id TEXT PRIMARY KEY,
      group_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      role TEXT DEFAULT 'member',
      joined_at TEXT NOT NULL,
      FOREIGN KEY (group_id) REFERENCES family_groups (id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS purchases (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      purchase_token TEXT UNIQUE NOT NULL,
      provider TEXT DEFAULT 'google_play',
      status TEXT DEFAULT 'VERIFIED',
      amount TEXT DEFAULT '$29.99',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS analytics_events (
      id TEXT PRIMARY KEY,
      user_id TEXT DEFAULT NULL,
      event_name TEXT NOT NULL,
      timestamp TEXT NOT NULL
    )
  `);

  console.log('Database tables initialized successfully!');
}

module.exports = {
  db,
  run,
  get,
  all,
  initDb
};
