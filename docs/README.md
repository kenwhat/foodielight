# Foodie's Delight - Food Ordering Web Application

A modern food ordering website built with **HTML, CSS, JavaScript** frontend and **Node.js, Express, MongoDB** backend. Features a menu, shopping cart, user authentication, and order management.

## 🚀 Tech Stack

**Frontend:**
- HTML5, CSS3, JavaScript (ES6+)
- Font Awesome Icons
- Responsive Design

**Backend:**
- Node.js + Express.js
- MongoDB (Database)
- JWT (Authentication)
- bcryptjs (Password Hashing)

## 📁 Project Structure

```
FoodOrdering/
├── server.js                # Express server
├── package.json            # Dependencies
├── .env                    # Environment config
├── models/                 # MongoDB schemas
│   ├── User.js
│   ├── MenuItem.js
│   ├── Order.js
│   └── Cart.js
├── routes/                 # API endpoints
│   ├── auth.js
│   ├── menu.js
│   ├── orders.js
│   ├── cart.js
│   └── users.js
├── middleware/             # Custom middleware
│   └── auth.js
├── src/                    # Frontend HTML
│   ├── index.html
│   ├── orders.html
│   ├── profile.html        # Combined from about.html & profile.html - includes editable user info & password change
│   ├── location.html
│   └── auth.html
├── assets/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── auth.js        # (Updated with API)
│   │   └── script.js
│   └── images/
├── MONGODB_SETUP.md        # Detailed setup guide
├── setup.bat              # Windows setup
├── setup.sh               # Linux/macOS setup
└── README.md             # This file
```

## ⚡ Quick Start

### Prerequisites
- Node.js (v14+)
- MongoDB (Local or Atlas)
- npm

### 1. Install & Configure

**Windows:**
```bash
setup.bat
```

**Linux/macOS:**
```bash
chmod +x setup.sh
./setup.sh
```

Or manually:
```bash
npm install
```

### 2. Configure MongoDB

Update `.env` file with your MongoDB connection:
```
MONGODB_URI=mongodb://localhost:27017/foodie-delight
JWT_SECRET=your_secret_key_here
```

### 3. Start Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server runs at: `http://localhost:5000`

### 4. Seed Menu Items

```bash
curl -X POST http://localhost:5000/api/menu/seed/initial
```

### 5. Open Frontend

Open `src/index.html` in your browser

## 📋 Features

- ✅ **User Authentication** - Register, login with JWT tokens
- ✅ **Menu Display** - Browse food and drinks with prices
- ✅ **Search Functionality** - Filter menu items by name
- ✅ **Shopping Cart** - Add items with quantity management
- ✅ **Order Placement** - Create and manage orders
- ✅ **Order History** - View all past orders in MongoDB
- ✅ **About Us** - Team information and contact details
- ✅ **User Profile** - Edit user information
- ✅ **Responsive Design** - Works on desktop and mobile devices
- ✅ **Secure Backend** - Password hashing, JWT authentication

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Menu
- `GET /api/menu` - Get all menu items
- `GET /api/menu/category/:category` - Get items by category
- `GET /api/menu/:id` - Get single item
- `POST /api/menu/seed/initial` - Seed initial menu

### Orders
- `GET /api/orders` - Get user's orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:orderId` - Get single order
- `PUT /api/orders/:orderId` - Update order
- `DELETE /api/orders/:orderId` - Delete order

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/add` - Add item to cart
- `PUT /api/cart/update/:itemName` - Update quantity
- `DELETE /api/cart/remove/:itemName` - Remove item
- `DELETE /api/cart/clear` - Clear cart

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID

## 📚 Documentation

For detailed setup instructions, see **[MONGODB_SETUP.md](./MONGODB_SETUP.md)**

## 🛠️ Development

### Available Scripts

```bash
npm start      # Run production server
npm run dev    # Run development server with auto-reload
npm install    # Install dependencies
```

### Environment Variables

Create `.env` file with:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/foodie-delight
JWT_SECRET=your_super_secret_key_change_in_production
NODE_ENV=development
```

## 🗄️ Database Collections

- **Users** - Registered users with hashed passwords
- **MenuItems** - Food and drink menu items
- **Orders** - Customer orders
- **Carts** - Shopping carts by user

## 🔒 Security Features

✓ Password hashing with bcrypt  
✓ JWT token authentication  
✓ CORS protection  
✓ Input validation  
✓ Protected API routes  

## 🐛 Troubleshooting

**MongoDB not connecting?**
- Ensure MongoDB is running: `net start MongoDB` (Windows)
- Check connection string in `.env`

**CORS errors?**
- Frontend must be at `http://localhost` 
- Backend runs at `http://localhost:5000`

**Token expired?**
- Tokens expire in 7 days
- User needs to login again

**Port already in use?**
- Change `PORT` in `.env`

## 📖 Usage

1. **Register** - Create new account with email
2. **Login** - Sign in with credentials
3. **Browse Menu** - View food and drink items
4. **Add to Cart** - Add items with quantity
5. **Place Order** - Checkout and complete order
6. **View History** - See all past orders
7. **Update Profile** - Edit personal information

## 🚀 Deployment

### MongoDB Atlas (Recommended)
1. Create cluster at https://www.mongodb.com/cloud/atlas
2. Get connection string
3. Update `.env` with Atlas URI

### Production Checklist
- [ ] Change JWT_SECRET
- [ ] Use MongoDB Atlas
- [ ] Set NODE_ENV=production
- [ ] Enable HTTPS
- [ ] Add rate limiting
- [ ] Configure CORS whitelist
- [ ] Set up error logging

## 📝 License

Open source - free to use and modify

## 👥 Author

Created December 2024

---

**Ready to get started?** See [Quick Start](#-quick-start) section above or read [MONGODB_SETUP.md](./MONGODB_SETUP.md) for detailed instructions.
- **Search**: Use the search bar to filter menu items
- **Place Order**: Click "Place Order" to complete your order
- **View History**: Click "Order History" to see previous orders
- **Remove Items**: Click "Remove" to remove items from cart

## Technologies Used

- HTML5
- CSS3 (Flexbox, Grid, Responsive Design)
- Vanilla JavaScript (ES6+)
- LocalStorage API for data persistence
- Google Fonts (Poppins)

## Team

- Kenneth Crismas
- Yuking Villarojo
- Christian jade pelebino
- Jonard Gazo

## License

© 2025 Foodie's Delight. All rights reserved.
