// Import Express and initialize the account router.
const express = require('express');
const router = express.Router();

// Import our SQLite database connection.
const db = require('../data/database');

// Import Node's built-in password security tools.
const { randomBytes, scrypt } = require('node:crypto');
const { promisify } = require('node:util');

// Allow us to use async and await when hashing passwords.
const hashPassword = promisify(scrypt);

// Display the login page.
router.get('/login', (req, res) => {
    res.render('login', { title: 'Log in' });
});

// Temporary mock login until we implement authentication.
router.post('/login', (req, res) => {
    res.redirect(303, '/profile');
});

// Display the registration page.
router.get('/register', (req, res) => {
    res.render('register', {
        title: 'Enroll at the Academy'
    });
});

// Process the registration form.
router.post('/register', async (req, res) => {

    // Retrieve information submitted through the form.
    const {
        wizardName,
        email,
        password,
        confirmPassword,
        school
    } = req.body || {};

    // Display registration errors using our existing template.
    function showError(message) {
        return res.status(400).render('register', {
            title: 'Enroll at the Academy',
            error: message
        });
    }

    // Make sure all required fields are completed.
    if (![wizardName, email, password, confirmPassword, school]
        .every(value => typeof value === 'string' && value.trim())) {
        return showError('Please complete all required fields.');
    }

    // Check that both passwords match.
    if (password !== confirmPassword) {
        return showError('Passwords do not match.');
    }

    // Make sure the selected school exists.
    const schools = ['Flame', 'Frost', 'Storm', 'Nature', 'Shadow'];

    if (!schools.includes(school)) {
        return showError('Please select a valid school.');
    }

    // Check whether the username or email already exists.
    const existingUser = db.prepare(`
        SELECT id FROM users
        WHERE username = ? OR email = ?
    `).get(wizardName.trim(), email.trim());

    if (existingUser) {
        return showError('Username or email already exists.');
    }

    // Generate a random salt for the new account.
    const salt = randomBytes(16).toString('hex');

    // Hash the password before storing it.
    const passwordHash = await hashPassword(password, salt, 64);

    // Save the new account into the users table.
    const result = db.prepare(`
        INSERT INTO users
        (username, email, school, salt, password_hash)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT DO NOTHING
    `).run(
        wizardName.trim(),
        email.trim(),
        school,
        salt,
        passwordHash.toString('hex')
    );

    // Handle duplicate registrations submitted at the same time.
    if (result.changes === 0) {
        return showError('Username or email already exists.');
    }

    // Redirect the newly registered user to login.
    res.redirect(303, '/login');
});

// Export account routes for use in server.js.
module.exports = router;