
const express = require('express');
const router = express.Router();

const products = require('../data/products');

// Display the logged-in user's profile.
router.get('/profile', (req, res) => {

    // Redirect guests to login.
    if (!req.user) {
        return res.redirect('/login');
    }

    const user = req.user;

    // Initialize account data if it doesn't exist.
    user.inventory ||= [];
    user.wishlist ||= [];
    user.orderHistory ||= [];

    // Get inventory products.
    const inventory = user.inventory
        .map(item => ({
            ...item,
            product: products.find(
                product => product.slug === item.slug
            )
        }))
        .filter(item => item.product);

    // Get wishlist products.
    const wishlist = user.wishlist
        .map(slug => products.find(
            product => product.slug === slug
        ))
        .filter(Boolean);

    // Display profile.
    res.render('profile', {
        title: 'My Profile',
        user,
        inventory,
        wishlist,
        orderHistory: user.orderHistory
    });
});

module.exports = router;
