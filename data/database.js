// Import SQLite and Node's file path utilities.
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');

// Create or open our SQLite database.
const db = new DatabaseSync(
    path.join(__dirname, 'emporium.db')
);

// Enable foreign key relationships between tables.
db.exec('PRAGMA foreign_keys = ON');

// Allow other files to access our database.
module.exports = db;

// Create the users table to store registered accounts.
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY,
        username TEXT NOT NULL UNIQUE COLLATE NOCASE,
        email TEXT NOT NULL UNIQUE COLLATE NOCASE,
        school TEXT NOT NULL,
        salt TEXT NOT NULL,
        password_hash TEXT NOT NULL
    );
`);

// Create the shopping cart table and connect items
// to their respective user accounts.
db.exec(`
    CREATE TABLE IF NOT EXISTS cart_items (
        user_id INTEGER NOT NULL,
        product_slug TEXT NOT NULL,
        product_name TEXT NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 9),

        PRIMARY KEY (user_id, product_slug),

        FOREIGN KEY (user_id)
            REFERENCES users(id)
            ON DELETE CASCADE
    );
`);