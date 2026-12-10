const express = require('express');
const products = require('../data/products');

const router = express.Router();

const categoryImages = {
  wearables: '/images/products/starlight-pointed-hat.svg',
  weapons: '/images/products/oakheart-wand.svg',
  companions: '/images/products/baby-ember-dragon.svg',
  miscellaneous: '/images/products/healing-potion.svg'
};
const featuredSlugs = ['baby-ember-dragon', 'frostwalker-boots', 'stormcaller-staff', 'oakheart-wand'];

router.get('/', (req, res) => {
  const featured = featuredSlugs.map(slug => products.find(p => p.slug === slug)).filter(Boolean);
  res.render('home', { title: 'Home', categoryImages, featured });
});

module.exports = router;