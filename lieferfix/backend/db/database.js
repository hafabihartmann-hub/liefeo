const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'lieferfix.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    -- Users
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      avatar_url TEXT,
      role TEXT DEFAULT 'customer',
      loyalty_points INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- Addresses
    CREATE TABLE IF NOT EXISTS addresses (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      street TEXT NOT NULL,
      city TEXT NOT NULL,
      zip TEXT NOT NULL,
      lat REAL,
      lng REAL,
      is_default INTEGER DEFAULT 0
    );

    -- Restaurants
    CREATE TABLE IF NOT EXISTS restaurants (
      id TEXT PRIMARY KEY,
      owner_id TEXT REFERENCES users(id),
      name TEXT NOT NULL,
      description TEXT,
      category TEXT NOT NULL,
      cuisine_tags TEXT DEFAULT '[]',
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      zip TEXT NOT NULL,
      lat REAL,
      lng REAL,
      phone TEXT,
      image_url TEXT,
      cover_url TEXT,
      rating REAL DEFAULT 0,
      rating_count INTEGER DEFAULT 0,
      delivery_time_min INTEGER DEFAULT 25,
      delivery_time_max INTEGER DEFAULT 45,
      min_order REAL DEFAULT 0,
      delivery_fee REAL DEFAULT 0,
      is_open INTEGER DEFAULT 1,
      has_delivery INTEGER DEFAULT 1,
      has_pickup INTEGER DEFAULT 1,
      has_dine_in INTEGER DEFAULT 1,
      is_eco_certified INTEGER DEFAULT 0,
      premium_plan INTEGER DEFAULT 0,
      commission_rate REAL DEFAULT 0.01,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Restaurant opening hours
    CREATE TABLE IF NOT EXISTS opening_hours (
      id TEXT PRIMARY KEY,
      restaurant_id TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
      day_of_week INTEGER NOT NULL,
      open_time TEXT NOT NULL,
      close_time TEXT NOT NULL
    );

    -- Menu categories
    CREATE TABLE IF NOT EXISTS menu_categories (
      id TEXT PRIMARY KEY,
      restaurant_id TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0
    );

    -- Menu items
    CREATE TABLE IF NOT EXISTS menu_items (
      id TEXT PRIMARY KEY,
      restaurant_id TEXT NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
      category_id TEXT REFERENCES menu_categories(id),
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image_url TEXT,
      allergens TEXT DEFAULT '[]',
      nutritional_info TEXT DEFAULT '{}',
      is_available INTEGER DEFAULT 1,
      is_popular INTEGER DEFAULT 0,
      is_vegan INTEGER DEFAULT 0,
      is_vegetarian INTEGER DEFAULT 0,
      prep_time_minutes INTEGER DEFAULT 10,
      sort_order INTEGER DEFAULT 0
    );

    -- Orders
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      restaurant_id TEXT NOT NULL REFERENCES restaurants(id),
      status TEXT DEFAULT 'pending',
      order_type TEXT DEFAULT 'delivery',
      items TEXT NOT NULL,
      subtotal REAL NOT NULL,
      delivery_fee REAL DEFAULT 0,
      service_fee REAL DEFAULT 0,
      total REAL NOT NULL,
      delivery_address TEXT,
      scheduled_at TEXT,
      estimated_delivery TEXT,
      driver_id TEXT REFERENCES users(id),
      driver_lat REAL,
      driver_lng REAL,
      special_instructions TEXT,
      loyalty_points_earned INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    -- Group orders
    CREATE TABLE IF NOT EXISTS group_orders (
      id TEXT PRIMARY KEY,
      restaurant_id TEXT NOT NULL REFERENCES restaurants(id),
      creator_id TEXT NOT NULL REFERENCES users(id),
      code TEXT UNIQUE NOT NULL,
      status TEXT DEFAULT 'open',
      delivery_address TEXT,
      scheduled_at TEXT,
      expires_at TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS group_order_items (
      id TEXT PRIMARY KEY,
      group_order_id TEXT NOT NULL REFERENCES group_orders(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id),
      user_name TEXT NOT NULL,
      items TEXT NOT NULL,
      subtotal REAL NOT NULL
    );

    -- Table reservations
    CREATE TABLE IF NOT EXISTS reservations (
      id TEXT PRIMARY KEY,
      restaurant_id TEXT NOT NULL REFERENCES restaurants(id),
      user_id TEXT NOT NULL REFERENCES users(id),
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      party_size INTEGER NOT NULL,
      status TEXT DEFAULT 'pending',
      pre_order_items TEXT DEFAULT '[]',
      pre_order_total REAL DEFAULT 0,
      special_requests TEXT,
      confirmation_code TEXT UNIQUE NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Reviews
    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      restaurant_id TEXT NOT NULL REFERENCES restaurants(id),
      user_id TEXT NOT NULL REFERENCES users(id),
      order_id TEXT REFERENCES orders(id),
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      comment TEXT,
      restaurant_reply TEXT,
      is_verified INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Loyalty rewards
    CREATE TABLE IF NOT EXISTS loyalty_transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      order_id TEXT REFERENCES orders(id),
      points_delta INTEGER NOT NULL,
      reason TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Push tokens
    CREATE TABLE IF NOT EXISTS push_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id),
      token TEXT NOT NULL,
      platform TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Favorites
    CREATE TABLE IF NOT EXISTS favorites (
      user_id TEXT NOT NULL REFERENCES users(id),
      restaurant_id TEXT NOT NULL REFERENCES restaurants(id),
      created_at TEXT DEFAULT (datetime('now')),
      PRIMARY KEY (user_id, restaurant_id)
    );

    -- Coupons
    CREATE TABLE IF NOT EXISTS coupons (
      id TEXT PRIMARY KEY,
      restaurant_id TEXT REFERENCES restaurants(id),
      code TEXT UNIQUE NOT NULL,
      discount_type TEXT NOT NULL,
      discount_value REAL NOT NULL,
      min_order REAL DEFAULT 0,
      max_uses INTEGER DEFAULT 100,
      used_count INTEGER DEFAULT 0,
      expires_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

module.exports = { getDb };
