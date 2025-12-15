const express = require('express');
const Order = require('../models/Order');
const Tracking = require('../models/Tracking');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Get all orders for the current user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId }).sort({ date: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single order
router.get('/:orderId', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId, userId: req.userId });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new order
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { items, total, deliveryAddress, notes, allergies, dietaryPreferences, specialNotes } = req.body;
    
    console.log('[POST /orders] Request received');
    console.log('[POST /orders] userId:', req.userId);
    console.log('[POST /orders] items:', items);
    console.log('[POST /orders] total:', total);
    console.log('[POST /orders] deliveryAddress:', deliveryAddress);
    console.log('[POST /orders] allergies:', allergies);
    console.log('[POST /orders] dietaryPreferences:', dietaryPreferences);
    console.log('[POST /orders] specialNotes:', specialNotes);

    if (!items || items.length === 0) {
      console.warn('[POST /orders] Validation failed: No items');
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    if (total === undefined || total === null || isNaN(total)) {
      console.warn('[POST /orders] Validation failed: Invalid total', total);
      return res.status(400).json({ error: 'Valid total amount is required' });
    }

    // Generate unique order ID
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const order = new Order({
      orderId,
      userId: req.userId,
      items: items.map(item => ({
        name: item.name || '',
        price: parseFloat(item.price) || 0,
        quantity: parseInt(item.quantity) || 1,
        image: item.image || ''
      })),
      total: parseFloat(total),
      deliveryAddress: deliveryAddress || 'Not specified',
      notes: notes || '',
      allergies: Array.isArray(allergies) ? allergies : [],
      dietaryPreferences: Array.isArray(dietaryPreferences) ? dietaryPreferences : [],
      specialNotes: specialNotes || '',
      status: 'Completed'
    });

    console.log('[POST /orders] Order object created:', order);
    await order.save();
    console.log('[POST /orders] Order saved successfully');

    // Create tracking record for the order
    try {
      console.log('[POST /orders] Creating tracking for orderId:', order.orderId);
      const tracking = new Tracking({
        orderId: order.orderId,
        stages: [
          { stage: 'Order Placed', completed: true, completedAt: new Date() },
          { stage: 'Preparing', completed: false },
          { stage: 'Out for Delivery', completed: false },
          { stage: 'Delivered', completed: false }
        ],
        currentStage: 'Order Placed',
        startTime: new Date(),
        estimatedDelivery: new Date(Date.now() + 60000) // 1 minute from now
      });
      const savedTracking = await tracking.save();
      console.log('[POST /orders] Tracking record created and saved:', savedTracking._id);

      // Start automatic progression
      console.log('[POST /orders] Starting automatic progression for orderId:', order.orderId);
      startTrackingProgression(order.orderId);
      console.log('[POST /orders] Progression started successfully');
    } catch (trackingError) {
      console.error('[POST /orders] Error creating tracking:', trackingError.message);
      console.error('[POST /orders] Tracking error details:', trackingError);
      // Don't fail the order if tracking fails, just log it
    }

    res.status(201).json({
      message: 'Order placed successfully',
      order
    });
  } catch (error) {
    console.error('[POST /orders] Catch block - Error:', error.message);
    console.error('[POST /orders] Full error:', error);
    console.error('[POST /orders] Error stack:', error.stack);
    res.status(400).json({ 
      error: error.message || 'Unknown error occurred',
      errorName: error.name,
      errorStack: error.stack
    });
  }
});

// Update order status
router.put('/:orderId', authMiddleware, async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findOne({ orderId: req.params.orderId, userId: req.userId });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (status) order.status = status;
    await order.save();

    res.json({
      message: 'Order updated successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete order
router.delete('/:orderId', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findOneAndDelete({ orderId: req.params.orderId, userId: req.userId });
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({
      message: 'Order deleted successfully',
      order
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Map to store tracking intervals
const trackingIntervals = new Map();

// Automatic tracking progression function
function startTrackingProgression(orderId) {
  // Clear any existing interval for this order
  if (trackingIntervals.has(orderId)) {
    clearInterval(trackingIntervals.get(orderId));
  }

  const stages = ['Order Placed', 'Preparing', 'Out for Delivery', 'Delivered'];
  let currentStageIndex = 0;
  let updateCount = 0;
  const totalUpdates = 4; // 4 stages to progress through

  console.log(`[Tracking] Starting progression for order ${orderId}`);

  const interval = setInterval(async () => {
    try {
      if (updateCount >= totalUpdates) {
        console.log(`[Tracking] Order ${orderId} delivery completed`);
        clearInterval(interval);
        trackingIntervals.delete(orderId);
        return;
      }

      currentStageIndex = updateCount;
      const newStage = stages[currentStageIndex];

      const tracking = await Tracking.findOne({ orderId });
      if (!tracking) {
        console.log(`[Tracking] Tracking not found for ${orderId}`);
        clearInterval(interval);
        trackingIntervals.delete(orderId);
        return;
      }

      // Update the stage
      tracking.currentStage = newStage;
      tracking.stages[currentStageIndex].completed = true;
      tracking.stages[currentStageIndex].completedAt = new Date();

      await tracking.save();
      console.log(`[Tracking] Order ${orderId} progressed to: ${newStage} (${updateCount + 1}/${totalUpdates})`);

      updateCount++;
    } catch (error) {
      console.error(`[Tracking] Error updating tracking for ${orderId}:`, error.message);
      clearInterval(interval);
      trackingIntervals.delete(orderId);
    }
  }, 15000); // Update every 15 seconds (4 updates x 15 = 60 seconds)

  trackingIntervals.set(orderId, interval);
}

module.exports = router;

