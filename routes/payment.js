
const express = require('express');
const products = require('../data/products');
const users = require('../data/user');
const db = require('../data/database');

const router = express.Router();

// Find a product in the catalog.
const find = slug => products.find(
    product => product.slug === slug
);

// Read this user's cart from SQLite.
function getLines(userId) {
    const rows = db.prepare(`
        SELECT product_slug, quantity
        FROM cart_items
        WHERE user_id = ?
        ORDER BY id
    `).all(userId);

    return rows
        .map(row => ({
            item: find(row.product_slug),
            qty: row.quantity
        }))
        .filter(line => line.item);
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
    if (!req.user) {
        res.locals.cartCount = 0;
        return next();
    }

    const lines = getLines(req.user.id);
    res.locals.cartCount = countOf(lines);

    next();
});

// Display the payment/cart page.
function show(res, user, lines, complete, error = '') {
    const total = totalOf(lines);

    res.render('payment', {
        title: complete ? 'Trade complete' : 'Confirm trade',
        lines,
        total,
        complete,
        user,
        error,
        afterTrade: complete
            ? user.gems
            : user.gems - total
    });
}

// Add a product to the cart.
router.post('/payment/add', (req, res) => {
    if (!req.user) {
        return res.redirect('/login');
    }

    const item = find(req.body.item);

    if (!item) {
        return res.status(404).send('Product not found.');
    }

    const existing = db.prepare(`
        SELECT quantity
        FROM cart_items
        WHERE user_id = ? AND product_slug = ?
    `).get(req.user.id, item.slug);

    if (existing) {
        db.prepare(`
            UPDATE cart_items
            SET quantity = MIN(quantity + 1, 9)
            WHERE user_id = ? AND product_slug = ?
        `).run(req.user.id, item.slug);
    } else {
        db.prepare(`
            INSERT INTO cart_items (
                user_id,
                product_slug,
                quantity
            )
            VALUES (?, ?, 1)
        `).run(req.user.id, item.slug);
    }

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
    if (!req.user) {
        return res.redirect('/login');
    }

    const slug = req.body.item;
    const action = req.body.action;

    const line = db.prepare(`
        SELECT quantity
        FROM cart_items
        WHERE user_id = ? AND product_slug = ?
    `).get(req.user.id, slug);

    if (!line) {
        return res.redirect('/payment');
    }

    if (action === 'increase') {
        db.prepare(`
            UPDATE cart_items
            SET quantity = MIN(quantity + 1, 9)
            WHERE user_id = ? AND product_slug = ?
        `).run(req.user.id, slug);

    } else if (action === 'decrease') {
        if (line.quantity <= 1) {
            db.prepare(`
                DELETE FROM cart_items
                WHERE user_id = ? AND product_slug = ?
            `).run(req.user.id, slug);
        } else {
            db.prepare(`
                UPDATE cart_items
                SET quantity = quantity - 1
                WHERE user_id = ? AND product_slug = ?
            `).run(req.user.id, slug);
        }

    } else if (action === 'remove') {
        db.prepare(`
            DELETE FROM cart_items
            WHERE user_id = ? AND product_slug = ?
        `).run(req.user.id, slug);
    }

    res.redirect('/payment');
});

// Display the cart.
router.get('/payment', (req, res) => {
    if (!req.user) {
        return res.redirect('/login');
    }

    show(
        res,
        req.user,
        getLines(req.user.id),
        false
    );
});

// Complete the mock trade.
router.post('/payment', (req, res) => {
    if (!req.user) {
        return res.redirect('/login');
    }

    const user = req.user;
    const lines = getLines(user.id);

    if (!lines.length) {
        return res.redirect('/shop');
    }

    const total = totalOf(lines);

    if (user.gems < total) {
        return show(
            res,
            user,
            lines,
            false,
            'You do not have enough Gems.'
        );
    }

    // Deduct Gems.
    user.gems -= total;

    // Add purchased items to inventory.
    lines.forEach(line => {
        addToInventory(
            user,
            line.item.slug,
            line.qty
        );
    });

    // Record the completed order.
    user.orderHistory ||= [];

    user.orderHistory.unshift({
        date: new Date(),
        total: total,
        items: lines.map(line => ({
            slug: line.item.slug,
            name: line.item.name,
            price: line.item.price,
            qty: line.qty
        }))
    });

    // Save the updated account data.
    users.saveUser(user);

    // Clear this user's cart after successful checkout.
    db.prepare(`
        DELETE FROM cart_items
        WHERE user_id = ?
    `).run(user.id);

    res.locals.cartCount = 0;

    // Display success without the old cart items.
    res.render('payment', {
        title: 'Trade complete',
        lines: [],
        total: 0,
        complete: true,
        user,
        error: '',
        afterTrade: user.gems
    });
});

module.exports = router;
