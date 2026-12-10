// Search route: filters the catalog by word, school(s), category, and max price.
const express = require('express');
const products = require('../data/products');

const router = express.Router();
const categories = ['wearables', 'weapons', 'companions', 'miscellaneous'];
const schools = ['flame', 'frost', 'storm', 'nature', 'shadow'];

router.get('/search', (req, res) => {
  const q = (req.query.q || '').trim().toLowerCase();
  // Checkboxes can send one value or several, so turn them into an array and keep only valid schools
  const selectedSchools = [].concat(req.query.school || []).filter(s => schools.includes(s));
  const category = categories.includes(req.query.category) ? req.query.category : '';
  const maxPrice = Number(req.query.maxPrice) > 0 ? Number(req.query.maxPrice) : 800;

  const results = products.filter(p => {
    // The words searched: name, description, category, and school
    const text = [p.name, p.description, p.category, p.school === 'all' ? '' : p.school]
      .join(' ').toLowerCase();
    return (!q || text.includes(q)) &&
      (!selectedSchools.length || selectedSchools.includes(p.school) || p.school === 'all') &&
      (!category || p.category === category) &&
      p.price <= maxPrice;
  });

  res.render('search', {
    title: 'Search', q: req.query.q || '', selectedSchools, category, maxPrice,
    categories, schools, results
  });
});

module.exports = router;