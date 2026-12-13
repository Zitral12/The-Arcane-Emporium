const express = require('express');
const path = require('path');
const user = require('./data/user');
const products = require('./data/products');
const store = require('./lib/store');

const app = express();
// Allow Express to read data submitted through HTML forms
app.use(express.urlencoded({ extended: false }));
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'views'));

// The navbar needs these on every page
app.use((req, res, next) => {
  res.locals.categories = ['wearables', 'weapons', 'companions', 'consumables'];
  res.locals.user = user;
  next();
});

// Home stand-in (Josue's page)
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

// YOUR routes
app.use(require('./routes/payment'));
app.use(require('./routes/shop'));
app.use(require('./routes/account'));
app.use(require('./routes/profile'));
app.use(require('./routes/home'));
app.use(require('./routes/search'));
app.use(require('./routes/faq'));
app.use(require('./routes/about'));
app.use(require('./routes/contact'));
app.use(require('./routes/sell'));

app.listen(3000, () => console.log('Running at http://localhost:3000/'));
