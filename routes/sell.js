
const express = require('express');
const products = require('../data/products');
const user = require('../data/user');
const marketplace = require('../data/marketplace');

const router = express.Router();

user.inventory ||= [];

// Find a product in the existing catalog
function findProduct(slug) {
  return products.find(product => product.slug === slug);
}

// Find an item in the user's inventory
function findInventoryItem(slug) {
  return user.inventory.find(item => item.slug === slug);
}

// Add an item to inventory
function addItem(slug, qty = 1) {
  const existing = findInventoryItem(slug);

  if (existing) {
    existing.qty += qty;
  } else {
    user.inventory.push({ slug, qty });
  }
}

// Remove an item from inventory
function removeItem(slug, qty = 1) {
  const existing = findInventoryItem(slug);

  if (!existing || existing.qty < qty) {
    return false;
  }

  existing.qty -= qty;

  if (existing.qty === 0) {
    user.inventory = user.inventory.filter(
      item => item.slug !== slug
    );
  }

  return true;
}

// Get marketplace listings with product information
function getListings() {
  return marketplace
    .map(listing => ({
      ...listing,
      product: findProduct(listing.slug)
    }))
    .filter(listing => listing.product);
}

// Display Sell & Trade
router.get('/sell', (req, res) => {
  const inventory = user.inventory
    .map(item => ({
      ...item,
      product: findProduct(item.slug)
    }))
    .filter(item => item.product);

  res.render('sell', {
    title: 'Sell & Trade',
    inventory,
    marketplace: getListings(),
    message: req.query.message || ''
  });
});

// List an inventory item
router.post('/sell/list', (req, res) => {
  const slug = req.body.slug;
  const price = Number(req.body.price);
  const qty = Number(req.body.qty);

  const product = findProduct(slug);
  const inventoryItem = findInventoryItem(slug);

  if (
    !product ||
    !inventoryItem ||
    !Number.isInteger(price) ||
    price < 1 ||
    !Number.isInteger(qty) ||
    qty < 1 ||
    qty > inventoryItem.qty
  ) {
    return res.redirect('/sell?message=Invalid listing details');
  }

  // Remove the listed items from available inventory
  removeItem(slug, qty);

  marketplace.push({
    id: Date.now(),
    slug,
    price,
    seller: user.name,
    sellerId: 'you',
    qty
  });

  res.redirect('/sell?message=Item listed successfully');
});

// Buy a marketplace listing
router.post('/sell/buy', (req, res) => {
  const id = Number(req.body.id);

  const listing = marketplace.find(item => item.id === id);

  if (!listing || listing.sellerId === 'you') {
    return res.redirect('/sell?message=Listing unavailable');
  }

  const total = listing.price * listing.qty;

  if (user.gems < total) {
    return res.redirect('/sell?message=Not enough Gems');
  }

  // Deduct Gems and add the purchased items
  user.gems -= total;
  addItem(listing.slug, listing.qty);

  // Remove the purchased listing
  const index = marketplace.findIndex(item => item.id === id);
  marketplace.splice(index, 1);

  res.redirect('/sell?message=Purchase successful');
});

// Simulate another player buying your listing
router.post('/sell/simulate-sale', (req, res) => {
  const id = Number(req.body.id);

  const listing = marketplace.find(item => item.id === id);

  if (!listing || listing.sellerId !== 'you') {
    return res.redirect('/sell?message=Listing unavailable');
  }

  // Credit Gems from the simulated sale
  user.gems += listing.price * listing.qty;

  // Remove the sold listing
  const index = marketplace.findIndex(item => item.id === id);
  marketplace.splice(index, 1);

  res.redirect('/sell?message=Simulated sale successful');
});

// Trade one inventory item for a marketplace listing
router.post('/sell/trade', (req, res) => {
  const id = Number(req.body.id);
  const offeredSlug = req.body.offeredSlug;

  const listing = marketplace.find(item => item.id === id);
  const offeredProduct = findProduct(offeredSlug);
  const offeredItem = findInventoryItem(offeredSlug);

  if (
    !listing ||
    listing.sellerId === 'you' ||
    !offeredProduct ||
    !offeredItem ||
    offeredItem.qty < 1
  ) {
    return res.redirect('/sell?message=Trade unavailable');
  }

  // Remove one offered item
  removeItem(offeredSlug, 1);

  // Add the received listing items
  addItem(listing.slug, listing.qty);

  // Remove the completed listing
  const index = marketplace.findIndex(item => item.id === id);
  marketplace.splice(index, 1);

  res.redirect('/sell?message=Trade successful');
});

module.exports = router;
