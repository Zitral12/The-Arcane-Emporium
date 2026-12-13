// Cart and mock checkout, all in one place: the payment page IS the cart.
const express = require('express');
const products = require('../data/products');
const store = require('../lib/store');

const router = express.Router();
const find = slug => products.find(p => p.slug === slug);

// The cart is stored in a browser cookie like "oakheart-wand:1,healing-potion:2"
// (item slug : quantity). Quantity stays between 1 and 9.
function getLines(req) {
  const raw = (req.headers.cookie || '').split(';').map(c => c.trim()).find(c => c.startsWith('cart='));
  if (!raw) return [];
  return decodeURIComponent(raw.slice(5)).split(',').map(pair => {
    const [slug, qty] = pair.split(':');
    const item = find(slug);
    return item ? { item, qty: Math.min(Math.max(parseInt(qty) || 1, 1), 9) } : null;
  }).filter(Boolean);
}

// Writes the cart back to the cookie (an empty cart removes the cookie)
function saveLines(res, lines) {
  if (!lines.length) return res.clearCookie('cart');
  res.cookie('cart', lines.map(l => l.item.slug + ':' + l.qty).join(','),
    { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 3600 * 1000 });
}

const totalOf = lines => lines.reduce((sum, l) => sum + l.item.price * l.qty, 0);

// Runs on every page: gives the navbar the number of items for "Cart (3)"
router.use((req, res, next) => {
  res.locals.cartCount = getLines(req).reduce((n, l) => n + l.qty, 0);
  next();
});

// Renders the payment page. balanceBefore = the Gems you had before this trade.
const show = (res, lines, complete, balanceBefore) => {
  const total = totalOf(lines);
  res.render('payment', {
    title: complete ? 'Trade complete' : 'Confirm trade',
    lines, total, complete, balanceBefore, afterTrade: balanceBefore - total
  });
};

// Show the cart / checkout page
router.get('/payment', (req, res) => show(res, getLines(req), false, res.locals.user.gems));

// "Add to cart" buttons post here, then send you back to the page you were on
router.post('/payment/add', (req, res) => {
  const item = find(req.body.item);
  if (item) {
    const lines = getLines(req);
    const line = lines.find(l => l.item.slug === item.slug);
    if (line) line.qty = Math.min(line.qty + 1, 9); else lines.push({ item, qty: 1 });
    saveLines(res, lines);
  }
  let back = '/payment';
  try { const u = new URL(req.get('Referer')); back = u.pathname + u.search; } catch (e) {}
  res.redirect(back);
});

// "Remove" button: drops one item from the cart
router.post('/payment/remove', (req, res) => {
  saveLines(res, getLines(req).filter(l => l.item.slug !== req.body.item));
  res.redirect('/payment');
});

// "Confirm trade" (mock): takes the Gems, adds the items to your inventory, empties the cart
router.post('/payment', (req, res) => {
  const lines = getLines(req);
  if (!lines.length) return res.redirect('/shop');
  const before = res.locals.user.gems;
  const total = totalOf(lines);
  if (before - total < 0) return show(res, lines, false, before);   // not enough gems

  store.setGems(res, before - total);
  store.addToInventory(req, res, lines);
  res.clearCookie('cart');
  res.locals.user = Object.assign({}, res.locals.user, { gems: before - total });   // navbar shows the new balance
  show(res, lines, true, before);
});

module.exports = router;