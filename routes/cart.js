const express = require('express');
const Cart = require('../models/Cart');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get user's cart
router.get('/', authMiddleware, async (req, res) => {
  try {
    let cart = await Cart.findOne({ userId: req.userId });
    if (!cart) {
      cart = new Cart({ userId: req.userId, items: [] });
      await cart.save();
    }
    res.json(cart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add item to cart
router.post('/add', authMiddleware, async (req, res) => {
  try {
    const { name, price, image, quantity = 1 } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({ error: 'Name and price are required' });
    }

    let cart = await Cart.findOne({ userId: req.userId });
    if (!cart) {
      cart = new Cart({ userId: req.userId, items: [] });
    }

    // Check if item already exists
    const existingItem = cart.items.find(item => item.name === name);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({
        name,
        price,
        image: image || '',
        quantity
      });
    }

    await cart.save();
    res.json({
      message: 'Item added to cart',
      cart
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update cart item quantity
router.put('/update/:itemName', authMiddleware, async (req, res) => {
  try {
    const { quantity } = req.body;
    const { itemName } = req.params;

    const cart = await Cart.findOne({ userId: req.userId });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    const item = cart.items.find(item => item.name === itemName);
    if (!item) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    if (quantity <= 0) {
      cart.items = cart.items.filter(item => item.name !== itemName);
    } else {
      item.quantity = quantity;
    }

    await cart.save();
    res.json({
      message: 'Cart updated',
      cart
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove item from cart
router.delete('/remove/:itemName', authMiddleware, async (req, res) => {
  try {
    const { itemName } = req.params;

    const cart = await Cart.findOne({ userId: req.userId });
    if (!cart) {
      return res.status(404).json({ error: 'Cart not found' });
    }

    cart.items = cart.items.filter(item => item.name !== itemName);
    await cart.save();

    res.json({
      message: 'Item removed from cart',
      cart
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Clear cart
router.delete('/clear', authMiddleware, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.userId });
    if (cart) {
      cart.items = [];
      cart.total = 0;
      await cart.save();
    }

    res.json({
      message: 'Cart cleared',
      cart: cart || { items: [], total: 0 }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Sync/Replace entire cart (replace all items, don't add duplicates)
router.put('/sync', authMiddleware, async (req, res) => {
  try {
    const { items } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({ error: 'Items must be an array' });
    }

    let cart = await Cart.findOne({ userId: req.userId });
    if (!cart) {
      cart = new Cart({ userId: req.userId, items: [] });
    }

    // Replace entire cart with new items (don't accumulate)
    cart.items = items.map(item => ({
      name: item.name,
      price: parseFloat(item.price),
      image: item.image || '',
      quantity: Math.max(parseInt(item.quantity) || 1, 1)  // Ensure minimum quantity of 1 for actual items
    }));

    // Calculate total
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    await cart.save();

    res.json({
      message: 'Cart synced',
      cart
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
