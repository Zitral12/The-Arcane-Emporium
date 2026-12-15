
const express = require('express');
const path = require('path');
const session = require('express-session');

const users = require('./data/user');
const products = require('./data/products');

const app = express();

// Allow Express to read submitted form data.
app.use(express.urlencoded({ extended: false }));

// Pug configuration.
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// Static files.
app.use(express.static(path.join(__dirname, 'public')));

// Session configuration.
app.use(session({
    secret: process.env.SESSION_SECRET || 'arcane-emporium-development-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Identify the currently logged-in account.
app.use((req, res, next) => {
    req.user = req.session.userId
        ? users.findById(req.session.userId)
        : null;

    // Make the current account available to Pug pages.
    // Guests will have no account information.
    res.locals.user = req.user;

    // Navbar information.
    res.locals.categories = [
        'wearables',
        'weapons',
        'companions',
        'consumables'
    ];

    next();
});

// Payment routes and cart-count middleware.
app.use(require('./routes/payment'));

// Home page.
app.get('/', (req, res) => {
    const categoryImages = {
        wearables: '/images/products/starlight-pointed-hat.svg',
        weapons: '/images/products/oakheart-wand.svg',
        companions: '/images/products/baby-ember-dragon.svg',
        consumables: '/images/products/healing-potion.svg'
    };

    const featured = products.filter(product => product.featured);

    res.render('home', {
        title: 'Home',
        categoryImages,
        featured
    });
});

// Other routes.
app.use(require('./routes/shop'));
app.use(require('./routes/account'));
app.use(require('./routes/profile'));
app.use(require('./routes/home'));
app.use(require('./routes/search'));
app.use(require('./routes/faq'));
app.use(require('./routes/about'));
app.use(require('./routes/contact'));
app.use(require('./routes/sell'));
app.use(require('./routes/wishlist'));

// 404 page.
app.use((req, res) => {
    res.status(404).render('404', {
        title: 'Not found'
    });
});

// Start server.
app.listen(3000, () => {
    console.log('Running at http://localhost:3000/');
});
