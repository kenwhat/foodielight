const express = require('express');
const MenuItem = require('../models/MenuItem');

const router = express.Router();

// Get all menu items
router.get('/', async (req, res) => {
  try {
    const items = await MenuItem.find({ available: true });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get menu items by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const items = await MenuItem.find({ category, available: true });
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single menu item
router.get('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create menu item (admin only)
router.post('/', async (req, res) => {
  try {
    const { name, price, image, category, description } = req.body;

    const menuItem = new MenuItem({
      name,
      price,
      image,
      category,
      description: description || ''
    });

    await menuItem.save();
    res.status(201).json(menuItem);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Seed default menu items
router.post('/seed/initial', async (req, res) => {
  try {
    const existingItems = await MenuItem.countDocuments();
    if (existingItems > 0) {
      return res.json({ message: 'Menu already seeded' });
    }

    const menuItems = [
      { name: 'Cheeseburger', price: 99.00, image: '/images/cheeseburger.png', category: 'Food', description: 'Delicious cheeseburger' },
      { name: 'French Fries', price: 69.00, image: '/images/frenchfries.jpg', category: 'Food', description: 'Crispy French fries' },
      { name: 'Spaghetti', price: 99.00, image: '/images/spaghetti.png', category: 'Food', description: 'Italian spaghetti' },
      { name: 'Chicken Wings', price: 199.00, image: '/images/ChickenWings.jpg', category: 'Food', description: 'Grilled chicken wings' },
      { name: 'Chicken Nuggets', price: 89.00, image: '/images/chickennuggets.jpg', category: 'Food', description: 'Golden chicken nuggets' },
      { name: 'Chicken Bucket', price: 599.00, image: '/images/chickenbuckkett.png', category: 'Food', description: 'Large chicken bucket' },
      { name: 'Coca-Cola', price: 59.00, image: '/images/coke.png', category: 'Drink', description: 'Cold Coca-Cola' },
      { name: 'Sprite', price: 59.00, image: '/images/sprite.png', category: 'Drink', description: 'Refreshing Sprite' },
      { name: 'Royal', price: 59.00, image: '/images/royal.png', category: 'Drink', description: 'Royal orange drink' },
      { name: 'Mountain Dew', price: 59.00, image: '/images/mountaindew.png', category: 'Drink', description: 'Mountain Dew' },
      { name: '7Up', price: 59.00, image: '/images/7Up.png', category: 'Drink', description: '7Up lemon drink' },
      { name: 'Blue Lemonade', price: 59.00, image: '/images/bluelemonade.png', category: 'Drink', description: 'Blue Lemonade' }
    ];

    const created = await MenuItem.insertMany(menuItems);
    res.status(201).json({
      message: 'Menu seeded successfully',
      count: created.length,
      items: created
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
