# 🍔 Foodie's Delight - Food Ordering Application

A full-stack food ordering application built with Node.js, Express, MongoDB, and vanilla JavaScript.

## 📋 Project Structure

```
📁 foodie-delight/
│
├─ 📁 config/                    # Configuration files
│  ├─ 📄 package.json
│  ├─ 📄 package-lock.json
│  ├─ 📄 .env                    (Environment variables)
│  └─ 📄 .gitignore
│
├─ 📁 models/                    # MongoDB Schemas
│  ├─ 📄 User.js                 (User model)
│  ├─ 📄 Cart.js                 (Shopping cart model)
│  ├─ 📄 MenuItem.js             (Menu item model)
│  └─ 📄 Order.js                (Order model)
│
├─ 📁 routes/                    # API Routes
│  ├─ 📄 auth.js                 (Authentication endpoints)
│  ├─ 📄 cart.js                 (Cart management endpoints)
│  ├─ 📄 menu.js                 (Menu retrieval endpoints)
│  ├─ 📄 orders.js               (Order management endpoints)
│  └─ 📄 users.js                (User profile endpoints)
│
├─ 📁 middleware/                # Express Middleware
│  └─ 📄 auth.js                 (JWT authentication middleware)
│
├─ 📁 public/                    # Frontend Assets (Static Files)
│  ├─ 📄 index.html              (Home page)
│  ├─ 📄 auth.html               (Login/Register page)
│  ├─ 📄 profile.html            (User profile & info page with editable fields & password change)
│  ├─ 📄 orders.html             (Order history page)
│  ├─ 📄 location.html           (Location page)
│  │
│  ├─ 📁 css/
│  │  └─ 📄 style.css            (Main stylesheet)
│  │
│  ├─ 📁 js/
│  │  ├─ 📄 auth.js              (Authentication logic)
│  │  └─ 📄 script.js            (Main frontend script)
│  │
│  └─ 📁 images/                 (Product images)
│     └─ [PNG/JPG files]
│
├─ 📁 docs/                      # Documentation & Server
│  ├─ 📄 README.md               (Project overview)
│  ├─ 📄 MONGODB_SETUP.md        (MongoDB setup guide)
│  └─ 📄 server.js               (Express server entry point)
│
└─ 📁 node_modules/              # Dependencies (auto-generated)

```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone or extract the project:**
   ```bash
   cd foodie-delight
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   - Edit `config/.env` with your MongoDB URI and JWT secret
   - See `docs/MONGODB_SETUP.md` for detailed setup instructions

4. **Start the server:**
   ```bash
   npm start
   ```
   - Server runs on `http://localhost:5000`
   - Frontend accessible at `http://localhost:5000`

5. **Access the application:**
   - Open `http://localhost:5000` in your browser

## 📚 Documentation

- **[MongoDB Setup Guide](docs/MONGODB_SETUP.md)** - Complete MongoDB configuration instructions
- **[API Reference](docs/API_REFERENCE.json)** - API endpoints documentation
- **[Server Configuration](docs/server.js)** - Main server entry point

## 🔧 Features

- ✅ User authentication with JWT
- ✅ Menu browsing with product images
- ✅ Shopping cart management
- ✅ Order placement with payment methods (GCash, Maya, Card, COD)
- ✅ Order history tracking
- ✅ User profile management
- ✅ Responsive design
- ✅ Real-time notifications
- ✅ Toast notifications for user feedback

## 📦 Dependencies

**Backend:**
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `jsonwebtoken` - JWT authentication
- `bcryptjs` - Password hashing
- `cors` - Cross-origin resource sharing
- `dotenv` - Environment variable management

**Frontend:**
- Vanilla JavaScript (ES6+)
- Font Awesome icons
- Google Fonts (Poppins)

## 🔐 Security

- Password hashing with bcryptjs (10 salt rounds)
- JWT token-based authentication (7-day expiration)
- CORS enabled for production
- Environment variables for sensitive data
- Input validation on both frontend and backend

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)
- `PUT /api/auth/profile` - Update user profile

### Cart
- `GET /api/cart` - Get user's cart (requires auth)
- `POST /api/cart/add` - Add item to cart (requires auth)
- `PUT /api/cart/update/:itemName` - Update item quantity
- `DELETE /api/cart/remove/:itemName` - Remove item from cart
- `DELETE /api/cart/clear` - Clear entire cart

### Menu
- `GET /api/menu` - Get all menu items

### Orders
- `GET /api/orders` - Get user's orders (requires auth)
- `POST /api/orders` - Create new order (requires auth)

### Users
- `GET /api/users/:userId` - Get user info (requires auth)

## 🗄️ Database Schema

### User
```javascript
{
  firstName: String,
  middleInitial: String,
  surname: String,
  fullName: String,
  email: String (unique),
  password: String (hashed),
  address: String,
  phoneNumber: String,
  verified: Boolean,
  registeredAt: Date,
  updatedAt: Date
}
```

### Cart
```javascript
{
  userId: ObjectId (unique),
  items: [
    {
      name: String,
      price: Number,
      quantity: Number,
      image: String
    }
  ],
  total: Number,
  updatedAt: Date
}
```

### Order
```javascript
{
  userId: ObjectId,
  items: Array,
  total: Number,
  paymentMethod: String,
  status: String,
  orderDate: Date,
  notes: String
}
```

### MenuItem
```javascript
{
  name: String,
  price: Number,
  category: String,
  description: String,
  image: String,
  available: Boolean
}
```

## 🎨 Frontend Features

- **Responsive Design** - Mobile-first approach
- **Modern UI** - Clean and intuitive interface
- **Real-time Cart** - Instant updates and notifications
- **Payment Selection** - Multiple payment methods
- **Order Tracking** - View order history and status
- **Authentication Modal** - Smooth login/register flow

## 🌟 Customer Reviews System

### What Has Been Done

The reviews system has been fully integrated with the following components:

1. **models/Review.js** - MongoDB schema for reviews
2. **routes/reviews.js** - API endpoints for reviews
3. **location.html** - Frontend with interactive star ratings and MongoDB integration

### Setup Instructions

#### Step 1: Verify Server Configuration

Ensure your server file (`docs/server.js`) includes the reviews route:

```javascript
// Routes
app.use('/api/auth', require('../routes/auth'));
app.use('/api/menu', require('../routes/menu'));
app.use('/api/orders', require('../routes/orders'));
app.use('/api/cart', require('../routes/cart'));
app.use('/api/users', require('../routes/users'));
app.use('/api/reviews', require('../routes/reviews'));
```

#### Step 2: MongoDB Collection

The reviews collection is created automatically on first review submission. The schema includes:

```javascript
{
  "_id": ObjectId,
  "userId": ObjectId,
  "userName": String,
  "email": String,
  "rating": Number (1-5),
  "title": String,
  "text": String (1-1000 characters),
  "helpful": Number,
  "createdAt": Date,
  "updatedAt": Date
}
```

#### Step 3: Reviews System Features

**Frontend Features:**
- ✅ Users must be logged in to submit reviews
- ✅ Login/register prompt for non-authenticated users
- ✅ Interactive 5-star rating system with visual feedback
- ✅ Real-time review display from MongoDB
- ✅ Average rating and star breakdown calculation
- ✅ Time display (e.g., "2 days ago", "3 weeks ago")
- ✅ Helpful button to mark useful reviews
- ✅ User avatars with gradient backgrounds

**Backend API Endpoints:**

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| GET | `/api/reviews` | No | Get all reviews sorted by newest |
| GET | `/api/reviews/stats/summary` | No | Get total reviews, average rating, rating breakdown |
| POST | `/api/reviews` | Yes | Submit a new review (body: rating, title, text) |
| PUT | `/api/reviews/:reviewId/helpful` | No | Increment helpful count for a review |
| DELETE | `/api/reviews/:reviewId` | Yes | Delete a review (owner only) |

#### Step 4: Testing the System

1. **Frontend Testing:**
   - Navigate to location.html
   - If not logged in: See "You must be logged in to submit a review"
   - Log in via the prompt
   - Submit a review with 1-5 stars and optional text

2. **Database Verification:**
   - Open MongoDB Compass
   - Navigate to: foodordering > foodie-delight > reviews
   - Verify your submitted review appears

3. **Display Validation:**
   - New reviews appear instantly on location.html
   - Overall rating updates automatically
   - Star breakdown shows correct counts per rating

### Important Notes

- **Permanent Storage:** Reviews are stored in MongoDB, not browser storage
- **Authentication Required:** Only logged-in users can submit reviews
- **Ownership:** Users can only delete their own reviews
- **Helpful Votes:** Anyone can mark a review as helpful (global counter)
- **Flexible Login:** UI updates in real-time without page refresh when logging in/out
- **No Minimum Text:** Users can submit reviews with 1 character or leave text empty

### Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Reviews not displaying | Check browser console for errors; verify MongoDB connection; ensure `/api/reviews` route is registered in server.js |
| Can't submit review when logged in | Verify JWT token is saved in localStorage; check browser network tab for 405/401 errors; confirm backend port is 5000 |
| "Not authenticated" error | Log in again; verify Bearer token is in Authorization header; check auth middleware configuration |
| Duplicate reviews appearing | This has been fixed with button disable logic during submission |

## 🚢 Deployment

For production deployment, see `docs/MONGODB_SETUP.md` for cloud hosting options:
- Heroku
- AWS
- Azure

## 📧 Support

For issues or questions, please refer to the documentation in the `docs/` folder.

## 📄 License

This project is open source and available under the MIT License.

---

**Built with ❤️ by the Foodie's Delight Team**

Last Updated: December 2024
