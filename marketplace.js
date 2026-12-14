
const products = require('./products');

const marketplace = products.slice(0, 4).map((product, index) => ({
  id: index + 1,
  slug: product.slug,
  price: Number(product.price) || 100,
  seller: ['MysticFox', 'CrystalMage', 'ShadowWizard', 'MoonKeeper'][index],
  sellerId: `mock${index + 1}`,
  qty: 1
}));

module.exports = marketplace;
