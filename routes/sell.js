// Selling: sell owned items back for Gems, or list a new item in the shop.
const express = require('express');
const products = require('../data/products');
const store = require('../lib/store');

const router = express.Router();
const categories = ['wearables', 'weapons', 'companions', 'miscellaneous'];
const schools = ['flame', 'frost', 'storm', 'nature', 'shadow'];

// Selling an item back pays half its price
const sellValue = p => Math.floor(p.price / 2);

// The Sell page: your inventory on top, the listing form below
router.get('/sell', (req, res) => {
  res.render('sell', {
    title: 'Sell',
    sellValue,
    listed: req.query.listed || '',
    listedCategory: req.query.cat || '',
    error: !!req.query.error
  });
});

// Confirm screen for selling one owned item (like the payment page, but your balance goes up)
router.get('/sell/confirm', (req, res) => {
  const line = store.inventory(req).find(l => l.item.slug === req.query.item);
  if (!line) return res.redirect('/sell');
  const before = res.locals.user.gems;
  res.render('sell-confirm', {
    title: 'Confirm sale', item: line.item, qty: line.qty, complete: false,
    value: sellValue(line.item), before, after: before + sellValue(line.item)
  });
});

// Confirm sale (mock): removes one copy and adds the Gems
router.post('/sell/confirm', (req, res) => {
  const owned = store.inventory(req);
  const line = owned.find(l => l.item.slug === req.body.item);
  if (!line) return res.redirect('/sell');

  const value = sellValue(line.item);
  const before = res.locals.user.gems;
  line.qty -= 1;
  store.saveInventory(res, owned.filter(l => l.qty > 0));
  store.setGems(res, before + value);
  res.locals.user = Object.assign({}, res.locals.user, { gems: before + value });   // navbar shows the new balance

  res.render('sell-confirm', {
    title: 'Sale complete', item: line.item, qty: line.qty, complete: true,
    value, before, after: before + value
  });
});

// List a new item: it is added to the shared product list, so the shop, search, and cart all see it.
// Listings live in server memory and disappear when the server restarts.
router.post('/sell/list', (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 40);
  const description = String(req.body.description || '').trim().slice(0, 200);
  const price = parseInt(req.body.price);
  const category = categories.includes(req.body.category) ? req.body.category : '';
  const school = schools.includes(req.body.school) ? req.body.school : 'all';

  if (!name || !description || !category || !(price > 0 && price <= 9999)) {
    return res.redirect('/sell?error=1');
  }

  // Make a unique address like "my-item" or "my-item-2"
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
  let slug = base, n = 2;
  while (products.some(p => p.slug === slug)) slug = base + '-' + n++;

  products.push({ name, slug, category, school, price, description, listedBy: res.locals.user.name });
  res.redirect('/sell?listed=' + slug + '&cat=' + category);
});

module.exports = router;