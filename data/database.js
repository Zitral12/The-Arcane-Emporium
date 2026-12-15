
const Database = require('better-sqlite3');
const path = require('path');

// Create or open the database file.
const db = new Database(
    path.join(__dirname, 'arcane-emporium.db')
);

// Enable foreign-key relationships.
db.pragma('foreign_keys = ON');

// Store registered accounts.
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password TEXT NOT NULL,
        school TEXT NOT NULL,
        gems INTEGER NOT NULL DEFAULT 1000,
        inventory TEXT NOT NULL DEFAULT '[]',
        wishlist TEXT NOT NULL DEFAULT '[]',
        order_history TEXT NOT NULL DEFAULT '[]'
    );
`);

// Store each account's shopping cart.
db.exec(`
    CREATE TABLE IF NOT EXISTS cart_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        product_slug TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 1
            CHECK (quantity BETWEEN 1 AND 9),

        FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE CASCADE,

        UNIQUE (user_id, product_slug)
    );
`);

module.exports = db;
