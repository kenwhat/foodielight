const mongoose = require('mongoose');
const MenuItem = require('./models/MenuItem');

// Connect to MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/foodie-delight';

mongoose.connect(mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('Connected to MongoDB');

  // Price updates
  const priceUpdates = [
    { name: 'Veggie Pizza', price: 149.99 },
    { name: 'Onion Rings', price: 99.99 },
    { name: 'Mac N Cheese', price: 120.00 },
    { name: 'Apple Juice', price: 59.00 },
    { name: 'Dr Pepper', price: 59.00 },
    { name: 'Nestea', price: 59.00 }
  ];

  try {
    for (const update of priceUpdates) {
      const result = await MenuItem.findOneAndUpdate(
        { name: update.name },
        { price: update.price },
        { new: true }
      );
      
      if (result) {
        console.log(`✅ Updated: ${result.name} - New price: ₱${result.price}`);
      } else {
        console.log(`⚠️ Not found: ${update.name}`);
      }
    }

    console.log('\n✅ Price updates completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating prices:', error);
    process.exit(1);
  }
}).catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});
