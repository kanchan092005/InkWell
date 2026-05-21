require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const connectDB = require('../config/db');

const products = [
  {
    name: 'Pen',
    price: 15,
    quantity: 3,
    description: 'Smooth-writing ballpoint pen, blue ink',
  },
  {
    name: 'Notebook',
    price: 100,
    quantity: 3,
    description: 'A5 ruled notebook, 200 pages',
  },
  {
    name: 'Pencil',
    price: 10,
    quantity: 3,
    description: 'HB graphite pencil',
  },
  {
    name: 'Eraser',
    price: 5,
    quantity: 3,
    description: 'Dust-free white eraser',
  },
  {
    name: 'Sharpener',
    price: 20,
    quantity: 3,
    description: 'Double-hole metal sharpener',
  },
  {
    name: 'Highlighter',
    price: 35,
    quantity: 3,
    description: 'Yellow fluorescent highlighter',
  },
  {
    name: 'Ruler',
    price: 25,
    quantity: 3,
    description: '30cm transparent plastic ruler',
  },
  {
    name: 'Stapler',
    price: 150,
    quantity: 3,
    description: 'Mini desktop stapler with staples',
  },
];

const seedDB = async () => {
  await connectDB();

  try {
    // Clear existing products
    await Product.deleteMany({});
    console.log('🗑️  Existing products cleared.');

    // Insert new products
    await Product.insertMany(products);
    console.log(`✅ ${products.length} products seeded successfully!`);

    products.forEach((p) =>
      console.log(`   • ${p.name} — ₹${p.price} (qty: ${p.quantity})`)
    );
  } catch (error) {
    console.error('❌ Seeding error:', error);
  } finally {
    mongoose.connection.close();
    console.log('\nDatabase connection closed.');
  }
};

seedDB();
