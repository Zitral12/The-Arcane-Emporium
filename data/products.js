// Miscellaneous items are not tied to a school: school is 'all'.
// Images are found automatically: add public/images/products/<slug>.png (or .svg, .jpg, .webp).
const products = [
  // Wearables
  { name: 'Starlight Pointed Hat', slug: 'starlight-pointed-hat', category: 'wearables', school: 'storm', price: 120, featured: true, description: 'A pointed hat stitched with tiny glowing stars.' },
  { name: 'Emberweave Robe', slug: 'emberweave-robe', category: 'wearables', school: 'flame', price: 250, description: 'A warm robe woven from ember-thread that never cools.' },
  { name: 'Frostwalker Boots', slug: 'frostwalker-boots', category: 'wearables', school: 'frost', price: 180, description: 'Boots that leave a trail of frost and never slip on ice.' },
  { name: 'Ring of Focus', slug: 'ring-of-focus', category: 'wearables', school: 'nature', price: 300, description: 'A silver ring that steadies your mind during long spells.' },
  { name: 'Moonstone Amulet', slug: 'moonstone-amulet', category: 'wearables', school: 'shadow', price: 350, description: 'An amulet that glows softly at night.' },
  // Weapons
  { name: 'Oakheart Wand', slug: 'oakheart-wand', category: 'weapons', school: 'nature', price: 200, description: 'A wand carved from the heart of an old oak.' },
  { name: 'Stormcaller Staff', slug: 'stormcaller-staff', category: 'weapons', school: 'storm', price: 400, featured: true, description: 'A tall staff that crackles with lightning.' },
  { name: 'Shadowglass Dagger', slug: 'shadowglass-dagger', category: 'weapons', school: 'shadow', price: 275, description: 'A dagger of black glass that drinks in light.' },
  { name: 'Tome of Whispers', slug: 'tome-of-whispers', category: 'weapons', school: 'shadow', price: 320, description: 'A spell book that whispers its secrets to the reader.' },
  { name: 'Crystal Orb of Sight', slug: 'crystal-orb-of-sight', category: 'weapons', school: 'frost', price: 450, description: 'A crystal orb that shows what is hidden nearby.' },
  // Companions
  { name: 'Baby Ember Dragon', slug: 'baby-ember-dragon', category: 'companions', school: 'flame', price: 800, featured: true, description: 'A small dragon that hiccups sparks when it is happy.' },
  { name: 'Wise Snowy Owl', slug: 'wise-snowy-owl', category: 'companions', school: 'frost', price: 500, description: 'An owl that delivers your messages across the academy.' },
  { name: 'Ghost Cat', slug: 'ghost-cat', category: 'companions', school: 'shadow', price: 600, description: 'A cat that walks through walls and naps on bookshelves.' },
  { name: 'Living Fern Sprite', slug: 'living-fern-sprite', category: 'companions', school: 'nature', price: 450, description: 'A tiny fern spirit that grows flowers on your shoulder.' },
  { name: 'Floating Jellyfish', slug: 'floating-jellyfish', category: 'companions', school: 'storm', price: 550, description: 'A jellyfish that drifts through the air and hums.' },
  // Miscellaneous (available to every school)
  { name: 'Healing Potion', slug: 'healing-potion', category: 'miscellaneous', school: 'all', price: 40, featured: true, description: 'Restores your strength after a long duel.' },
  { name: 'Mana Tonic', slug: 'mana-tonic', category: 'miscellaneous', school: 'all', price: 60, description: 'A fizzy tonic that refills your magic.' },
  { name: 'Reagent Pouch', slug: 'reagent-pouch', category: 'miscellaneous', school: 'all', price: 75, description: 'A pouch of herbs and powders for brewing.' },
  { name: 'Spell Scroll', slug: 'spell-scroll', category: 'miscellaneous', school: 'all', price: 90, description: 'A one-use scroll with a random spell from any school.' },
  { name: 'Treasure Map', slug: 'treasure-map', category: 'miscellaneous', school: 'all', price: 150, description: 'A map to a hidden stash somewhere on campus.' }
];

// Use an item's own image if a file named after its slug exists
const fs = require('fs');
const path = require('path');
products.forEach(p => {
  const ext = ['png', 'jpg', 'jpeg', 'webp', 'svg'].find(e =>
    fs.existsSync(path.join(__dirname, '..', 'public', 'images', 'products', p.slug + '.' + e)));
  if (ext) p.image = '/images/products/' + p.slug + '.' + ext;
});

module.exports = products;