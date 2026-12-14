// Shopping routes: the full shop, one category, one school, and single product pages.
const express = require('express');
const products = require('../data/products');

const router = express.Router();
const categories = ['wearables', 'weapons', 'companions', 'miscellaneous'];
const schools = ['flame', 'frost', 'storm', 'nature', 'shadow'];
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);   // "frost" -> "Frost"

// Builds the shop page for an optional category and/or school
const shopPage = (res, { category, school }) => {
  const heading = school ? cap(school) + ' items' : category ? cap(category) : 'All Items';
  res.render('shop', {
    title: heading, heading, categories, schools,
    items: products.filter(p =>
      (!category || p.category === category) &&
      // items with school 'all' (miscellaneous) show up under every school
      (!school || p.school === school || p.school === 'all'))
  });
};

router.get('/shop', (req, res) => shopPage(res, {}));                  // /shop

router.get('/shop/school/:school', (req, res, next) =>                 // /shop/school/frost
  schools.includes(req.params.school) ? shopPage(res, { school: req.params.school }) : next());

router.get('/shop/:category', (req, res, next) =>                      // /shop/weapons
  categories.includes(req.params.category) ? shopPage(res, { category: req.params.category }) : next());

// One product page: /products/weapons/oakheart-wand
router.get('/products/:category/:slug', (req, res, next) => {
  const product = products.find(p => p.slug === req.params.slug && p.category === req.params.category);
  if (!product) return next();                                         // unknown product -> 404
  // Up to four other items from the same category
  const related = products
    .filter(p => p.category === product.category && p.slug !== product.slug)
    .slice(0, 4);
  res.render('product', { title: product.name, product, related });
});

module.exports = router;