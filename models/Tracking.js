const mongoose = require('mongoose');

const trackingSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
    required: true,
    ref: 'Order'
  },
  stages: [
    {
      stage: {
        type: String,
        enum: ['Order Placed', 'Preparing', 'Out for Delivery', 'Delivered'],
        required: true
      },
      completed: {
        type: Boolean,
        default: false
      },
      completedAt: Date
    }
  ],
  currentStage: {
    type: String,
    enum: ['Order Placed', 'Preparing', 'Out for Delivery', 'Delivered'],
    default: 'Order Placed'
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  estimatedDelivery: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Tracking', trackingSchema);
