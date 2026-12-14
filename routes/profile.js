
const express = require('express');
const router = express.Router();

const products = require('../data/products');
const user = require('../data/user');

router.get('/profile', (req, res) => {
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

    res.render('profile', {
        title: 'My Profile',
        user,
        inventory,
        wishlist,
        orderHistory: user.orderHistory
    });
});

module.exports = router;
