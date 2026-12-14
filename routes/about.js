// Import Express and create the About page router.
const express = require('express');
const router = express.Router();

// Display the About page when visitors access /about.
router.get('/about', (req, res) => {
    res.render('about', {
        title: 'About Us'
    });
});

// Export the router for use in server.js.
module.exports = router;