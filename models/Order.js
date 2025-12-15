const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: {
    type: String,
    unique: true,
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [
    {
      name: String,
      price: Number,
      quantity: Number,
      image: String,
      _id: false
    }
  ],
  total: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Cancelled'],
    default: 'Completed'
  },
  deliveryAddress: {
    type: String,
    trim: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  formattedDate: String,
  notes: {
    type: String,
    trim: true
  },
  allergies: {
    type: [String],
    default: []
  },
  dietaryPreferences: {
    type: [String],
    default: []
  },
  specialNotes: {
    type: String,
    trim: true,
    default: ''
  }
});

// Generate formatted date before saving
orderSchema.pre('save', function(next) {
  if (!this.formattedDate) {
    this.formattedDate = this.date.toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
