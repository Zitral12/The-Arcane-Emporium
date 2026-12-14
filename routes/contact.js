// Import Express and create the Contact page router.
const express = require('express');
const router = express.Router();

// Display the Contact page when visitors access /contact.
router.get('/contact', (req, res) => {
    res.render('contact', {
        title: 'Contact Us',
        submitted: false
    });
});

// Simulate sending a letter and display a confirmation.
router.post('/contact', (req, res) => {
    res.render('contact', {
        title: 'Letter Sent',
        submitted: true
    });
});

// Export the router for use in server.js.
module.exports = router;