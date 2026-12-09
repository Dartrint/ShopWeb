import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

export type Category = 'strings' | 'keys' | 'audio' | 'percussion'

export type Product = {
  id: string
  sku: string
  name: { vi: string; en: string }
  description: { vi: string; en: string }
  alt: { vi: string; en: string }
  category: Category
  price: number
  stock: number
  image: string
  published: boolean
  featured: boolean
}

const starterProducts: Product[] = [
  {
    id: 'guitar-electric-s01',
    sku: 'DRT-001',
    name: { vi: 'Guitar điện S01', en: 'S01 Electric Guitar' },
    description: {
      vi: 'Một cây guitar dáng cổ điển cho buổi tập đầu tiên và những hợp âm quen.',
      en: 'A classic-shaped guitar for first practice sessions and familiar chords.',
    },
    alt: { vi: 'Cận cảnh thân guitar điện màu kem, dây đàn và bộ pickup', en: 'Close-up of a cream electric guitar body, strings, and pickups' },
    category: 'strings',
    price: 7890000,
    stock: 4,
    image: '/products/electric-guitar.jpg',
    published: true,
    featured: false,
  },
  {
    id: 'guitar-acoustic-a02',
    sku: 'DRT-002',
    name: { vi: 'Guitar acoustic A02', en: 'A02 Acoustic Guitar' },
    description: {
      vi: 'Thùng đàn gỗ dáng dreadnought, phù hợp để luyện hợp âm và đệm hát.',
      en: 'A dreadnought-style acoustic for chord practice and singer-songwriter sessions.',
    },
    alt: { vi: 'Cận cảnh người đang chơi guitar acoustic bằng gỗ', en: 'Close-up of someone playing a wooden acoustic guitar' },
    category: 'strings',
    price: 4590000,
    stock: 6,
    image: '/products/acoustic-guitar.jpg',
    published: true,
    featured: true,
  },
  {
    id: 'piano-grand-p88',
    sku: 'DRT-003',
    name: { vi: 'Piano Grand P88', en: 'P88 Grand Piano' },
    description: {
      vi: 'Piano dáng grand cho không gian biểu diễn và luyện tập tại nhà.',
      en: 'A grand-style piano for performance spaces and home practice.',
    },
    alt: { vi: 'Phím đàn piano grand trong không gian tối', en: 'Grand piano keys in a low-lit room' },
    category: 'keys',
    price: 52900000,
    stock: 2,
    image: '/products/keyboard.jpg',
    published: true,
    featured: false,
  },
  {
    id: 'drum-kit-studio',
    sku: 'DRT-004',
    name: { vi: 'Bộ trống Studio 5', en: 'Studio 5 Drum Kit' },
    description: {
      vi: 'Bộ trống acoustic cho luyện tập nhịp điệu và biểu diễn.',
      en: 'An acoustic drum kit for rhythm practice and performance.',
    },
    alt: { vi: 'Người chơi trống sau bộ trống acoustic dưới ánh đèn sân khấu', en: 'A drummer behind an acoustic kit under stage lighting' },
    category: 'percussion',
    price: 12900000,
    stock: 5,
    image: '/products/drum-kit.jpg',
    published: true,
    featured: false,
  },
  {
    id: 'microphone-stage-m1',
    sku: 'DRT-005',
    name: { vi: 'Micro Stage M1', en: 'Stage M1 Microphone' },
    description: {
      vi: 'Micro có dây cho luyện giọng, thu âm cơ bản hoặc buổi diễn nhỏ.',
      en: 'A wired microphone for vocal practice, basic recording, or small performances.',
    },
    alt: { vi: 'Micro đặt trên giá trong phòng thu âm', en: 'Microphone on a stand in a recording studio' },
    category: 'audio',
    price: 1250000,
    stock: 9,
    image: '/products/microphone.jpg',
    published: true,
    featured: false,
  },
  {
    id: 'headphones-monitor-h2',
    sku: 'DRT-006',
    name: { vi: 'Tai nghe Monitor H2', en: 'Monitor H2 Headphones' },
    description: {
      vi: 'Tai nghe chụp tai phục vụ luyện tập và nghe lại bản thu.',
      en: 'Over-ear headphones for practice and listening back to recordings.',
    },
    alt: { vi: 'Tai nghe phòng thu màu tối', en: 'Dark studio headphones' },
    category: 'audio',
    price: 1690000,
    stock: 7,
    image: '/products/headphones.jpg',
    published: true,
    featured: false,
  },
]

export function openDatabase(path: string) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })
  const db = new DatabaseSync(path)
  db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;')
  initializeDatabase(db)
  return db
}

export function initializeDatabase(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('shopper', 'owner')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      sku TEXT NOT NULL UNIQUE,
      name_vi TEXT NOT NULL,
      name_en TEXT NOT NULL,
      description_vi TEXT NOT NULL,
      description_en TEXT NOT NULL,
      alt_vi TEXT NOT NULL,
      alt_en TEXT NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('strings', 'keys', 'audio', 'percussion')),
      price INTEGER NOT NULL CHECK (price >= 0),
      stock INTEGER NOT NULL CHECK (stock >= 0),
      image TEXT NOT NULL,
      published INTEGER NOT NULL DEFAULT 0,
      featured INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      reference TEXT NOT NULL UNIQUE,
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT NOT NULL,
      total INTEGER NOT NULL CHECK (total >= 0),
      status TEXT NOT NULL CHECK (status IN ('payment_setup_required', 'cancelled')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      sku TEXT NOT NULL,
      name TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      line_total INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lesson_registrations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      course TEXT NOT NULL CHECK (course IN ('beginner', 'electric')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at);
    CREATE INDEX IF NOT EXISTS orders_created_idx ON orders(created_at DESC);
  `)

  const insert = db.prepare(`
    INSERT OR IGNORE INTO products (
      id, sku, name_vi, name_en, description_vi, description_en, alt_vi, alt_en,
      category, price, stock, image, published, featured
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)
  for (const product of starterProducts) {
    insert.run(
      product.id,
      product.sku,
      product.name.vi,
      product.name.en,
      product.description.vi,
      product.description.en,
      product.alt.vi,
      product.alt.en,
      product.category,
      product.price,
      product.stock,
      product.image,
      Number(product.published),
      Number(product.featured),
    )
  }
}

export function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    sku: String(row.sku),
    name: { vi: String(row.name_vi), en: String(row.name_en) },
    description: { vi: String(row.description_vi), en: String(row.description_en) },
    alt: { vi: String(row.alt_vi), en: String(row.alt_en) },
    category: row.category as Category,
    price: Number(row.price),
    stock: Number(row.stock),
    image: String(row.image),
    published: Boolean(row.published),
    featured: Boolean(row.featured),
  }
}
