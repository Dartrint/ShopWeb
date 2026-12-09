CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  password_salt TEXT,
  role TEXT NOT NULL CHECK (role IN ('shopper', 'owner')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE TABLE products (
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

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  address TEXT NOT NULL,
  total INTEGER NOT NULL CHECK (total >= 0),
  status TEXT NOT NULL CHECK (status IN ('payment_setup_required', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL,
  sku TEXT NOT NULL,
  name TEXT NOT NULL,
  unit_price INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  line_total INTEGER NOT NULL
);

CREATE TABLE lesson_registrations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  course TEXT NOT NULL CHECK (course IN ('beginner', 'electric')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE auth_attempts (
  ip_hash TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  reset_at INTEGER NOT NULL
);

CREATE INDEX sessions_expiry_idx ON sessions(expires_at);
CREATE INDEX orders_created_idx ON orders(created_at DESC);
CREATE INDEX auth_attempts_expiry_idx ON auth_attempts(reset_at);

INSERT OR IGNORE INTO products (
  id, sku, name_vi, name_en, description_vi, description_en, alt_vi, alt_en,
  category, price, stock, image, published, featured
) VALUES
  (
    'guitar-electric-s01', 'DRT-001', 'Guitar điện S01', 'S01 Electric Guitar',
    'Một cây guitar dáng cổ điển cho buổi tập đầu tiên và những hợp âm quen.',
    'A classic-shaped guitar for first practice sessions and familiar chords.',
    'Cận cảnh thân guitar điện màu kem, dây đàn và bộ pickup',
    'Close-up of a cream electric guitar body, strings, and pickups',
    'strings', 7890000, 4, '/products/electric-guitar.jpg', 1, 0
  ),
  (
    'guitar-acoustic-a02', 'DRT-002', 'Guitar acoustic A02', 'A02 Acoustic Guitar',
    'Thùng đàn gỗ dáng dreadnought, phù hợp để luyện hợp âm và đệm hát.',
    'A dreadnought-style acoustic for chord practice and singer-songwriter sessions.',
    'Cận cảnh người đang chơi guitar acoustic bằng gỗ',
    'Close-up of someone playing a wooden acoustic guitar',
    'strings', 4590000, 6, '/products/acoustic-guitar.jpg', 1, 1
  ),
  (
    'piano-grand-p88', 'DRT-003', 'Piano Grand P88', 'P88 Grand Piano',
    'Piano dáng grand cho không gian biểu diễn và luyện tập tại nhà.',
    'A grand-style piano for performance spaces and home practice.',
    'Phím đàn piano grand trong không gian tối',
    'Grand piano keys in a low-lit room',
    'keys', 52900000, 2, '/products/keyboard.jpg', 1, 0
  ),
  (
    'drum-kit-studio', 'DRT-004', 'Bộ trống Studio 5', 'Studio 5 Drum Kit',
    'Bộ trống acoustic cho luyện tập nhịp điệu và biểu diễn.',
    'An acoustic drum kit for rhythm practice and performance.',
    'Người chơi trống sau bộ trống acoustic dưới ánh đèn sân khấu',
    'A drummer behind an acoustic kit under stage lighting',
    'percussion', 12900000, 5, '/products/drum-kit.jpg', 1, 0
  ),
  (
    'microphone-stage-m1', 'DRT-005', 'Micro Stage M1', 'Stage M1 Microphone',
    'Micro có dây cho luyện giọng, thu âm cơ bản hoặc buổi diễn nhỏ.',
    'A wired microphone for vocal practice, basic recording, or small performances.',
    'Micro đặt trên giá trong phòng thu âm',
    'Microphone on a stand in a recording studio',
    'audio', 1250000, 9, '/products/microphone.jpg', 1, 0
  ),
  (
    'headphones-monitor-h2', 'DRT-006', 'Tai nghe Monitor H2', 'Monitor H2 Headphones',
    'Tai nghe chụp tai phục vụ luyện tập và nghe lại bản thu.',
    'Over-ear headphones for practice and listening back to recordings.',
    'Tai nghe phòng thu màu tối',
    'Dark studio headphones',
    'audio', 1690000, 7, '/products/headphones.jpg', 1, 0
  );
