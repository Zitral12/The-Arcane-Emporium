
const db = require('./database');

// Convert a database row into the JavaScript user object
// that the rest of the application already uses.
function formatUser(row) {
    if (!row) return null;

    return {
        id: row.id,
        name: row.name,
        email: row.email,
        password: row.password,
        school: row.school,
        gems: row.gems,
        inventory: JSON.parse(row.inventory || '[]'),
        wishlist: JSON.parse(row.wishlist || '[]'),
        orderHistory: JSON.parse(row.order_history || '[]')
    };
}

// Load all existing accounts from SQLite.
const users = db.prepare(
    'SELECT * FROM users'
).all().map(formatUser);

// Find an account using its email.
function findByEmail(email) {
    return users.find(
        user => user.email.toLowerCase() === email.toLowerCase()
    ) || null;
}

// Find an account using its ID.
function findById(id) {
    return users.find(
        user => user.id === Number(id)
    ) || null;
}

// Create a new account in SQLite.
function createUser({ name, email, password, school }) {
    const normalizedEmail = email.toLowerCase();

    const result = db.prepare(`
        INSERT INTO users (
            name,
            email,
            password,
            school,
            gems,
            inventory,
            wishlist,
            order_history
        )
        VALUES (?, ?, ?, ?, 1000, '[]', '[]', '[]')
    `).run(
        name,
        normalizedEmail,
        password,
        school
    );

    const newUser = {
        id: Number(result.lastInsertRowid),
        name,
        email: normalizedEmail,
        password,
        school,
        gems: 1000,
        inventory: [],
        wishlist: [],
        orderHistory: []
    };

    users.push(newUser);

    return newUser;
}

// Save changes made to a user's account.
function saveUser(user) {
    db.prepare(`
        UPDATE users
        SET
            name = ?,
            email = ?,
            password = ?,
            school = ?,
            gems = ?,
            inventory = ?,
            wishlist = ?,
            order_history = ?
        WHERE id = ?
    `).run(
        user.name,
        user.email,
        user.password,
        user.school,
        user.gems,
        JSON.stringify(user.inventory || []),
        JSON.stringify(user.wishlist || []),
        JSON.stringify(user.orderHistory || []),
        user.id
    );
}

module.exports = {
    users,
    findByEmail,
    findById,
    createUser,
    saveUser
};
