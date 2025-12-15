const express = require('express');
const router = express.Router();
const Tracking = require('../models/Tracking');
const Order = require('../models/Order');
const auth = require('../middleware/auth');

// Create tracking for a new order
router.post('/api/tracking/create', auth, async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ message: 'Order ID is required' });
    }

    // Check if order exists
    const order = await Order.findOne({ orderId });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Create tracking record with all 4 stages
    const tracking = new Tracking({
      orderId,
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

    await tracking.save();

    // Start automatic progression
    startTrackingProgression(orderId);

    res.json({ message: 'Tracking created successfully', tracking });
  } catch (error) {
    console.error('Error creating tracking:', error);
    res.status(500).json({ message: 'Error creating tracking', error: error.message });
  }
});

// Get tracking for an order
router.get('/api/tracking/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;

    const tracking = await Tracking.findOne({ orderId });
    if (!tracking) {
      return res.status(404).json({ message: 'Tracking not found' });
    }

    res.json(tracking);
  } catch (error) {
    console.error('Error getting tracking:', error);
    res.status(500).json({ message: 'Error getting tracking', error: error.message });
  }
});

// Get all tracking records for a user (through orders)
router.get('/api/tracking/user/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    // Get all orders for the user
    const orders = await Order.find({ userId });
    const orderIds = orders.map(o => o.orderId);

    // Get tracking for all these orders
    const trackings = await Tracking.find({ orderId: { $in: orderIds } });

    res.json(trackings);
  } catch (error) {
    console.error('Error getting user tracking:', error);
    res.status(500).json({ message: 'Error getting tracking', error: error.message });
  }
});

// Manually update tracking stage (for testing/admin)
router.put('/api/tracking/:orderId', auth, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { stage } = req.body;

    const validStages = ['Order Placed', 'Preparing', 'Out for Delivery', 'Delivered'];
    if (!validStages.includes(stage)) {
      return res.status(400).json({ message: 'Invalid stage' });
    }

    const tracking = await Tracking.findOne({ orderId });
    if (!tracking) {
      return res.status(404).json({ message: 'Tracking not found' });
    }

    // Update the current stage
    tracking.currentStage = stage;

    // Mark all stages up to and including this one as completed
    tracking.stages.forEach(s => {
      if (validStages.indexOf(s.stage) <= validStages.indexOf(stage)) {
        s.completed = true;
        if (!s.completedAt) {
          s.completedAt = new Date();
        }
      }
    });

    await tracking.save();
    res.json({ message: 'Tracking updated successfully', tracking });
  } catch (error) {
    console.error('Error updating tracking:', error);
    res.status(500).json({ message: 'Error updating tracking', error: error.message });
  }
});

// Automatic progression function
const trackingIntervals = new Map();

function startTrackingProgression(orderId) {
  // Clear any existing interval for this order
  if (trackingIntervals.has(orderId)) {
    clearInterval(trackingIntervals.get(orderId));
  }

  const stages = ['Order Placed', 'Preparing', 'Out for Delivery', 'Delivered'];
  let currentStageIndex = 0;
  let elapsedTime = 0;
  const totalDuration = 60000; // 1 minute in milliseconds
  const stageInterval = totalDuration / stages.length; // 15 seconds per stage

  const interval = setInterval(async () => {
    elapsedTime += 15000;
    currentStageIndex = Math.min(Math.floor(elapsedTime / stageInterval), stages.length - 1);

    try {
      const tracking = await Tracking.findOne({ orderId });
      if (!tracking) {
        clearInterval(interval);
        trackingIntervals.delete(orderId);
        return;
      }

      const newStage = stages[currentStageIndex];
      tracking.currentStage = newStage;

      // Mark all previous stages and current stage as completed
      tracking.stages.forEach((s, idx) => {
        if (idx <= currentStageIndex) {
          s.completed = true;
          if (!s.completedAt) {
            s.completedAt = new Date();
          }
        }
      });

      await tracking.save();

      // If delivery is complete, clear the interval
      if (currentStageIndex === stages.length - 1) {
        clearInterval(interval);
        trackingIntervals.delete(orderId);
      }
    } catch (error) {
      console.error('Error updating tracking progression:', error);
      clearInterval(interval);
      trackingIntervals.delete(orderId);
    }
  }, 15000); // Update every 15 seconds

  trackingIntervals.set(orderId, interval);
}

module.exports = router;
