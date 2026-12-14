
const express = require('express');
const router = express.Router();

const products = require('../data/products');

// Get all available products, including temporarily submitted listings
function getAllProducts(req) {
  return [
    ...products,
    ...(req.app.locals.sellerProducts || [])
  ];
}

// Make sure the cart exists
function getCart(req) {
  if (!req.session.cart) {
    req.session.cart = [];
  }

  return req.session.cart;
}

// Display cart
router.get('/', (req, res) => {
  const cart = getCart(req);

  const total = cart.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  res.render('cart', {
    title: 'Shopping Cart',
    cart,
    total
  });
});

// Add product to cart
router.post('/add', (req, res) => {
  const slug = req.body.item;

  const product = getAllProducts(req).find(p => p.slug === slug);

  if (!product) {
    return res.status(404).send('Product not found');
  }

  const cart = getCart(req);

  const existingItem = cart.find(item => item.slug === slug);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      image: product.image || '/images/products/placeholder.svg',
      quantity: 1
    });
  }

  res.redirect('/cart');
});

// Update product quantity
router.post('/update/:slug', (req, res) => {
  const slug = req.params.slug;
  const quantity = Number.parseInt(req.body.quantity, 10);

  const cart = getCart(req);
  const item = cart.find(item => item.slug === slug);

  if (!item) {
    return res.status(404).send('Cart item not found');
  }

  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
    return res.status(400).send('Quantity must be between 1 and 99');
  }

  item.quantity = quantity;

  res.redirect('/cart');
});

// Remove product from cart
router.post('/remove/:slug', (req, res) => {
  const slug = req.params.slug;

  req.session.cart = getCart(req).filter(item => item.slug !== slug);

  res.redirect('/cart');
});

// Empty the cart
router.post('/clear', (req, res) => {
  req.session.cart = [];

  res.redirect('/cart');
});

module.exports = router;
