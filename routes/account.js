// Import Express and initialize the account router.
const express = require('express');
const router = express.Router();

// Display the login page when requested.
router.get('/login', (req, res) => {
    res.render('login', { title: 'Log in' });
});

// Simulate a successful login by redirecting
// the user to their wizard profile.
router.post('/login', (req, res) => {
    res.redirect(303, '/profile');
});

// Display the registration page when users
// select the Enroll tab.

router.get('/register', (req, res) => {
    res.render('register', {
        title: 'Enroll at the Academy'
    });
});

// Export account routes for use in server.js.
module.exports = router;