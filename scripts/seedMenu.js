const mongoose = require('mongoose');
const MenuItem = require('./models/MenuItem');

// Connect to MongoDB
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/foodie-delight';

mongoose.connect(mongoUri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('Connected to MongoDB');

  // New menu items to add
  const newItems = [
    {
      name: 'Veggie Pizza',
      price: 12.99,
      image: 'images/veggiepizza.png',
      category: 'Food',
      description: 'Delicious vegetarian pizza with fresh vegetables',
      available: true
    },
    {
      name: 'Onion Rings',
      price: 5.99,
      image: 'images/onion_rings.png',
      category: 'Food',
      description: 'Crispy golden onion rings',
      available: true
    },
    {
      name: 'Mac N Cheese',
      price: 8.99,
      image: 'images/macNcheese.png',
      category: 'Food',
      description: 'Creamy mac and cheese',
      available: true
    },
    {
      name: 'Apple Juice',
      price: 3.99,
      image: 'images/apple juice.png',
      category: 'Drink',
      description: 'Fresh apple juice',
      available: true
    },
    {
      name: 'Dr Pepper',
      price: 2.99,
      image: 'images/dr pepper.png',
      category: 'Drink',
      description: 'Refreshing Dr Pepper',
      available: true
    },
    {
      name: 'Nestea',
      price: 2.99,
      image: 'images/nestea.png',
      category: 'Drink',
      description: 'Refreshing iced tea',
      available: true
    }
  ];

  try {
    // Check which items already exist
    for (const item of newItems) {
      const existingItem = await MenuItem.findOne({ name: item.name });
      
      if (!existingItem) {
        const createdItem = await MenuItem.create(item);
        console.log(`✅ Added: ${createdItem.name}`);
      } else {
        console.log(`⚠️ Already exists: ${item.name}`);
      }
    }

    console.log('\n✅ Seed completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding menu items:', error);
    process.exit(1);
  }
}).catch(err => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});
