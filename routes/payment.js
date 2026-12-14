
const express = require('express');
const products = require('../data/products');
const defaultUser = require('../data/user');

const router = express.Router();

const find = slug => products.find(p => p.slug === slug);

const userOf = res => res.locals.user || defaultUser;

// Read cart items from the browser cookie.
function getLines(req) {
    const raw = (req.headers.cookie || '')
        .split(';')
        .map(c => c.trim())
        .find(c => c.startsWith('cart='));

    if (!raw) return [];

    try {
        return decodeURIComponent(raw.slice(5))
            .split(',')
            .map(pair => {
                const [slug, qty] = pair.split(':');
                const item = find(slug);

                if (!item) return null;

                return {
                    item,
                    qty: Math.min(
                        Math.max(parseInt(qty, 10) || 1, 1),
                        9
                    )
                };
            })
            .filter(Boolean);
    } catch (error) {
        return [];
    }
}

// Save updated cart to the browser cookie.
function saveLines(res, lines) {
    if (!lines.length) {
        return res.clearCookie('cart');
    }

    res.cookie(
        'cart',
        lines.map(l => l.item.slug + ':' + l.qty).join(','),
        {
            httpOnly: true,
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000
        }
    );
}

// Calculate the total number of products.
const countOf = lines =>
    lines.reduce((count, line) => count + line.qty, 0);

// Calculate the total price.
const totalOf = lines =>
    lines.reduce(
        (sum, line) => sum + line.item.price * line.qty,
        0
    );

// Add purchased items to inventory.
function addToInventory(user, slug, qty = 1) {
    user.inventory ||= [];

    const existing = user.inventory.find(
        item => item.slug === slug
    );

    if (existing) {
        existing.qty += qty;
    } else {
        user.inventory.push({ slug, qty });
    }
}

// Make cart count available to every page.
router.use((req, res, next) => {
    const lines = getLines(req);
    res.locals.cartCount = countOf(lines);
    next();
});

// Display the payment/cart page.
function show(res, lines, complete) {
    const total = totalOf(lines);
    const currentUser = userOf(res);

    res.render('payment', {
        title: complete ? 'Trade complete' : 'Confirm trade',
        lines,
        total,
        complete,
        user: currentUser,
        afterTrade: complete
            ? currentUser.gems
            : currentUser.gems - total
    });
}

// Add a product to the cart.
router.post('/payment/add', (req, res) => {
    const item = find(req.body.item);

    if (!item) {
        return res.status(404).send('Product not found.');
    }

    const lines = getLines(req);

    const existingLine = lines.find(
        line => line.item.slug === item.slug
    );

    if (existingLine) {
        existingLine.qty = Math.min(existingLine.qty + 1, 9);
    } else {
        lines.push({ item, qty: 1 });
    }

    saveLines(res, lines);

    // Return to the page where the product was added.
    let back = '/shop';

    try {
        const referer = new URL(req.get('Referer'));
        referer.searchParams.set('added', '1');
        back = referer.pathname + referer.search;
    } catch (error) {
        back = '/shop?added=1';
    }

    res.redirect(back);
});

// Increase, decrease, or completely remove a product.
router.post('/payment/remove', (req, res) => {
    const lines = getLines(req);
    const slug = req.body.item;
    const action = req.body.action;

    const line = lines.find(
        l => l.item.slug === slug
    );

    if (!line) {
        return res.redirect('/payment');
    }

    if (action === 'increase') {
        line.qty = Math.min(line.qty + 1, 9);
    } else if (action === 'decrease') {
        line.qty -= 1;
    } else if (action === 'remove') {
        line.qty = 0;
    }

    const updatedLines = lines.filter(l => l.qty > 0);

    saveLines(res, updatedLines);

    res.redirect('/payment');
});

// Display the cart.
router.get('/payment', (req, res) => {
    show(res, getLines(req), false);
});

// Complete the mock trade.
router.post('/payment', (req, res) => {
    const lines = getLines(req);

    if (!lines.length) {
        return res.redirect('/shop');
    }

    const total = totalOf(lines);
    const currentUser = userOf(res);

    if (currentUser.gems < total) {
        return show(res, lines, false);
    }

    // Deduct Gems.
    currentUser.gems -= total;

    // Add purchased items to inventory.
    lines.forEach(line => {
        addToInventory(
            currentUser,
            line.item.slug,
            line.qty
        );
    });

    // Record the completed order.
    currentUser.orderHistory ||= [];

    currentUser.orderHistory.unshift({
        date: new Date(),
        total: total,
        items: lines.map(line => ({
            slug: line.item.slug,
            name: line.item.name,
            price: line.item.price,
            qty: line.qty
        }))
    });

    // Clear the cart after successful checkout.
    res.clearCookie('cart');
    res.locals.cartCount = 0;

    // Display success without the old cart items.
    res.render('payment', {
        title: 'Trade complete',
        lines: [],
        total: 0,
        complete: true,
        user: currentUser,
        afterTrade: currentUser.gems
    });
});

module.exports = router;
