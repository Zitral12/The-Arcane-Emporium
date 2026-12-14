// Import Express and initialize the FAQ router
const express = require('express');
const router = express.Router();

// Display the FAQ page when visitors access /faq
router.get('/faq', (req,res) => {
    res.render('faq', {
        title: 'Ask the Professor'
    });
});

// Export the router for use in server.js
module.exports = router;