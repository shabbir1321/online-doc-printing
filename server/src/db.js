import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../database.sqlite');
const db = new Database(dbPath);

// Initialize Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS pricing (
    id TEXT PRIMARY KEY,
    type TEXT, -- 'bw' or 'color'
    size TEXT, -- 'A4', 'A3'
    price_per_page REAL
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    file_name TEXT,
    file_path TEXT,
    pages INTEGER,
    copies INTEGER,
    color_mode TEXT, -- 'bw' or 'color'
    paper_size TEXT,
    total_cost REAL,
    status TEXT, -- 'PENDING', 'PAID', 'PRINTED'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed Pricing if empty
const pricingCheck = db.prepare('SELECT count(*) as count FROM pricing').get();
if (pricingCheck.count === 0) {
    const insert = db.prepare('INSERT INTO pricing (id, type, size, price_per_page) VALUES (?, ?, ?, ?)');
    insert.run('bw_a4', 'bw', 'A4', 2.0);
    insert.run('color_a4', 'color', 'A4', 10.0);
    insert.run('bw_a3', 'bw', 'A3', 5.0);
    insert.run('color_a3', 'color', 'A3', 20.0);
    console.log('[DB] Seeded default pricing');
}

export default db;
