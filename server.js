
const express = require('express');
const path = require('path');

const user = require('./data/user');
const products = require('./data/products');

const app = express();

// Allow Express to read submitted form data
app.use(express.urlencoded({ extended: false }));

// Pug configuration
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// Navbar information
app.use((req, res, next) => {
  res.locals.categories = [
    'wearables',
    'weapons',
    'companions',
    'consumables'
  ];

  res.locals.user = user;
  next();
});

// Payment routes and cart-count middleware
app.use(require('./routes/payment'));

// Home page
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

// Other routes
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


// 404 page
app.use((req, res) => {
  res.status(404).render('404', {
    title: 'Not found'
  });
});

// Start server
app.listen(3000, () => {
  console.log('Running at http://localhost:3000/');
});
