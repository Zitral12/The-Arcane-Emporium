// Keeps the shopper's Gems balance and owned items in browser cookies (no database or login).
const products = require('../data/products');
const baseUser = require('../data/user');

const OPTS = { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 3600 * 1000 };   // cookies last 7 days

// Reads one cookie by name from the request
function readCookie(req, name) {
  const raw = (req.headers.cookie || '').split(';').map(c => c.trim()).find(c => c.startsWith(name + '='));
  return raw ? decodeURIComponent(raw.slice(name.length + 1)) : '';
}

// Owned items are stored as "slug:qty,slug:qty"; this turns the cookie into a list of items
function inventory(req) {
  return readCookie(req, 'inv').split(',').filter(Boolean).map(pair => {
    const [slug, qty] = pair.split(':');
    const item = products.find(p => p.slug === slug);
    return item ? { item, qty: Math.min(Math.max(parseInt(qty) || 1, 1), 99) } : null;   // unknown items are dropped
  }).filter(Boolean);
}

function saveInventory(res, lines) {
  if (!lines.length) return res.clearCookie('inv');
  res.cookie('inv', lines.map(l => l.item.slug + ':' + l.qty).join(','), OPTS);
}

// Adds just-bought items to whatever the shopper already owns
function addToInventory(req, res, bought) {
  const owned = inventory(req);
  bought.forEach(b => {
    const line = owned.find(l => l.item.slug === b.item.slug);
    if (line) line.qty += b.qty; else owned.push({ item: b.item, qty: b.qty });
  });
  saveInventory(res, owned);
}

// Gems balance: the cookie wins; otherwise the starting balance from data/user.js
function gems(req) {
  const g = parseInt(readCookie(req, 'gems'));
  return Number.isFinite(g) ? g : baseUser.gems;
}
function setGems(res, amount) {
  res.cookie('gems', String(Math.max(0, Math.round(amount))), OPTS);
}

// Middleware: gives every page the current balance (user.gems) and inventory
function attach(req, res, next) {
  res.locals.user = Object.assign({}, baseUser, { gems: gems(req) });
  res.locals.inventory = inventory(req);
  next();
}

module.exports = { inventory, saveInventory, addToInventory, gems, setGems, attach };