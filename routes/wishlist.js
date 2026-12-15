
const express = require('express');
const router = express.Router();

const users = require('../data/user');
const products = require('../data/products');

// Add an item to the wishlist.
router.post('/wishlist/add', (req, res) => {
    // Require a logged-in account.
    if (!req.user) {
        return res.redirect('/login');
    }

    const user = req.user;
    const slug = req.body.slug;

    const product = products.find(
        item => item.slug === slug
    );

    if (!product) {
        return res.status(404).send('Product not found.');
    }

    user.wishlist ||= [];

    const alreadySaved = user.wishlist.includes(slug);

    if (!alreadySaved) {
        user.wishlist.push(slug);

        // Save the updated wishlist to SQLite.
        users.saveUser(user);
    }

    res.redirect(req.get('Referer') || '/profile#wishlist');
});

// Remove an item from the wishlist.
router.post('/wishlist/remove', (req, res) => {
    // Require a logged-in account.
    if (!req.user) {
        return res.redirect('/login');
    }

    const user = req.user;
    const slug = req.body.slug;

    user.wishlist ||= [];

    user.wishlist = user.wishlist.filter(
        item => item !== slug
    );

    // Save the updated wishlist to SQLite.
    users.saveUser(user);

    res.redirect('/profile#wishlist');
});

module.exports = router;
