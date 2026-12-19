import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'

let db: DatabaseSync | undefined

const dbFile = () => process.env.DATABASE_PATH || './data/sondreniente.db'
/* uploaded photos live next to the database file */
export const uploadsDir = () => join(dirname(dbFile()), 'uploads')

/* the sample content the shop starts with; edit it later in /admin */
const SEED_PRODUCTS = [
  ['dolphin', 'Dolphin', 89, null, 'turq', 'white', 'stripes', 'sky'],
  ['ultra', 'Ultramarine', 99, null, 'ultra', 'sky', 'waves', 'white'],
  ['palm', 'Palm Beach', 89, null, 'green', 'white', 'dots', 'turq'],
  ['bubble', 'Bubblegum', 89, null, 'pink', 'white', 'stripes', 'violet'],
  ['lilac', 'Lilac Pool', 99, null, 'violet', 'sky', 'half', 'white'],
  ['silver', 'Silver Fish', 89, null, 'gray', 'turq', 'waves', 'blue'],
  ['disco', 'Disco 85', 119, 4, 'blue', 'pink', 'dots', 'white'],
  ['sunset', 'Sunset Strip', 119, 2, 'pink', 'violet', 'half', 'sky'],
  ['lagoon', 'Blue Lagoon', 109, 5, 'sky', 'ultra', 'stripes', 'white']
]
const SEED_SETTINGS: Record<string, string> = {
  email: 'sondreniente@example.com',
  instagram: 'sondreniente',
  phone: '',
  spotify: '',
  circumference: '57',
  lookbookYears: '[]'
}

export function useDb(): DatabaseSync {
  if (db) return db
  const file = dbFile()
  mkdirSync(dirname(file), { recursive: true })
  mkdirSync(uploadsDir(), { recursive: true })
  db = new DatabaseSync(file)
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL, stock INTEGER,
      c1 TEXT NOT NULL, c2 TEXT NOT NULL, pattern TEXT NOT NULL, c3 TEXT NOT NULL,
      sort INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY CHECK (id = 1), password_hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS drawings (
      id TEXT PRIMARY KEY, file TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
  `)
  const cols = db.prepare('PRAGMA table_info(products)').all() as { name: string }[]
  if (!cols.some(c => c.name === 'image')) db.exec('ALTER TABLE products ADD COLUMN image TEXT')
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM products').get() as { n: number }
  const seeded = db.prepare("SELECT 1 AS x FROM settings WHERE key = 'email'").get()
  if (!n && !seeded) {
    const ip = db.prepare('INSERT INTO products (id,name,price,stock,c1,c2,pattern,c3,sort) VALUES (?,?,?,?,?,?,?,?,?)')
    SEED_PRODUCTS.forEach((p, i) => ip.run(...(p as [string, string, number, number | null, string, string, string, string]), i))
    const is = db.prepare('INSERT OR IGNORE INTO settings (key,value) VALUES (?,?)')
    for (const [k, v] of Object.entries(SEED_SETTINGS)) is.run(k, v)
  }
  ensureAdmin(db)
  return db
}
