# MongoDB Integration Setup Guide

## Overview
Your Food Ordering application now has a complete MongoDB backend with Node.js and Express.js. This replaces the localStorage-based system with a robust, scalable database solution.

## Project Structure

```
FoodOrdering/
├── server.js                  # Express server entry point
├── package.json              # Dependencies configuration
├── .env                      # Environment variables
├── .gitignore               # Git ignore rules
├── models/                  # MongoDB Schemas
│   ├── User.js             # User schema with bcrypt password hashing
│   ├── MenuItem.js         # Menu items schema
│   ├── Order.js            # Orders schema
│   └── Cart.js             # Shopping cart schema
├── routes/                  # API endpoints
│   ├── auth.js             # Authentication endpoints
│   ├── menu.js             # Menu endpoints
│   ├── orders.js           # Orders endpoints
│   ├── cart.js             # Cart endpoints
│   └── users.js            # User endpoints
├── middleware/             # Express middleware
│   └── auth.js             # JWT authentication middleware
├── src/                    # Frontend (HTML files)
├── assets/                 # Frontend assets
│   ├── css/
│   ├── js/                # Updated with API calls
│   └── images/
└── README.md              # Documentation
```

## Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

This will install:
- **express**: Web framework
- **mongoose**: MongoDB ODM
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **cors**: Cross-Origin Resource Sharing
- **dotenv**: Environment variables
- **express-validator**: Input validation
- **nodemon**: Auto-reload during development (dev dependency)

### 2. Configure MongoDB

#### Option A: MongoDB Locally
1. Download and install MongoDB Community Edition from https://www.mongodb.com/try/download/community
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   ```

#### Option B: MongoDB Atlas (Cloud)
1. Create account at https://www.mongodb.com/cloud/atlas
2. Create a cluster and get connection string
3. Update `.env` file:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/foodie-delight
   ```

### 3. Environment Configuration

The `.env` file contains:
```
PORT=5000                                          # Server port
MONGODB_URI=mongodb://localhost:27017/foodie-delight  # MongoDB connection
JWT_SECRET=your_jwt_secret_key_change_this_in_production  # JWT signing key
NODE_ENV=development                               # Environment
```

**⚠️ IMPORTANT: Change JWT_SECRET in production!**

### 4. Start the Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server will run at: `http://localhost:5000`

### 5. Verify Server is Running

Check: `http://localhost:5000/api/health`

Expected response:
```json
{
  "status": "Server is running",
  "timestamp": "2024-12-04T..."
}
```

### 6. Seed Menu Items

Initialize menu items with a POST request:
```bash
curl -X POST http://localhost:5000/api/menu/seed/initial
```

Or in JavaScript:
```javascript
fetch('http://localhost:5000/api/menu/seed/initial', { method: 'POST' })
  .then(r => r.json())
  .then(data => console.log(data));
```

## API Endpoints

### Authentication (`/api/auth`)

#### Register User
- **POST** `/api/auth/register`
- Body:
```json
{
  "firstName": "John",
  "middleInitial": "M",
  "surname": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

#### Login
- **POST** `/api/auth/login`
- Body:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```
- Returns: `{ token, user }`

#### Get Current User
- **GET** `/api/auth/me`
- Headers: `Authorization: Bearer {token}`

#### Update Profile
- **PUT** `/api/auth/profile`
- Headers: `Authorization: Bearer {token}`
- Body:
```json
{
  "firstName": "Jane",
  "address": "123 Main St",
  "phoneNumber": "555-1234"
}
```

### Menu (`/api/menu`)

#### Get All Menu Items
- **GET** `/api/menu`

#### Get Items by Category
- **GET** `/api/menu/category/Food` or `/api/menu/category/Drink`

#### Get Single Item
- **GET** `/api/menu/{id}`

### Orders (`/api/orders`)

#### Get User's Orders
- **GET** `/api/orders`
- Headers: `Authorization: Bearer {token}`

#### Create Order
- **POST** `/api/orders`
- Headers: `Authorization: Bearer {token}`
- Body:
```json
{
  "items": [
    { "name": "Cheeseburger", "price": 99, "quantity": 2, "image": "..." }
  ],
  "total": 198,
  "deliveryAddress": "123 Main St",
  "notes": "No onions"
}
```

#### Update Order Status
- **PUT** `/api/orders/{orderId}`
- Headers: `Authorization: Bearer {token}`
- Body: `{ "status": "Completed" }`

#### Delete Order
- **DELETE** `/api/orders/{orderId}`
- Headers: `Authorization: Bearer {token}`

### Cart (`/api/cart`)

#### Get Cart
- **GET** `/api/cart`
- Headers: `Authorization: Bearer {token}`

#### Add Item to Cart
- **POST** `/api/cart/add`
- Headers: `Authorization: Bearer {token}`
- Body:
```json
{
  "name": "Cheeseburger",
  "price": 99,
  "image": "...",
  "quantity": 1
}
```

#### Update Item Quantity
- **PUT** `/api/cart/update/{itemName}`
- Headers: `Authorization: Bearer {token}`
- Body: `{ "quantity": 3 }`

#### Remove Item
- **DELETE** `/api/cart/remove/{itemName}`
- Headers: `Authorization: Bearer {token}`

#### Clear Cart
- **DELETE** `/api/cart/clear`
- Headers: `Authorization: Bearer {token}`

### Users (`/api/users`)

#### Get All Users
- **GET** `/api/users`

#### Get User by ID
- **GET** `/api/users/{id}`

## Frontend Integration

### Updated JavaScript Files

1. **assets/js/auth.js**
   - Updated `handleRegister()` - calls `/api/auth/register`
   - Updated `handleLogin()` - calls `/api/auth/login`
   - Uses JWT tokens for authentication
   - Stores user and token in localStorage

2. **assets/js/script.js** (requires updates)
   - Cart operations should call `/api/cart` endpoints
   - Order history should call `/api/orders` endpoints

### Example: API Call in Frontend

```javascript
// Register user
async function register(firstName, surname, email, password) {
  const response = await fetch('http://localhost:5000/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName, surname, email, password })
  });
  return await response.json();
}

// Login user
async function login(email, password) {
  const response = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await response.json();
  if (data.token) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
  }
  return data;
}

// Get cart with authorization
async function getCart() {
  const token = localStorage.getItem('token');
  const response = await fetch('http://localhost:5000/api/cart', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  return await response.json();
}
```

## MongoDB Collections Reference

### Users Collection
```javascript
{
  _id: ObjectId,
  firstName: String,
  middleInitial: String,
  surname: String,
  fullName: String,
  email: String (unique),
  password: String (hashed with bcrypt),
  address: String,
  phoneNumber: String,
  verified: Boolean,
  registeredAt: Date,
  updatedAt: Date
}
```

### Menu Items Collection
```javascript
{
  _id: ObjectId,
  name: String (unique),
  price: Number,
  image: String,
  category: String (Food|Drink),
  description: String,
  available: Boolean,
  createdAt: Date
}
```

### Orders Collection
```javascript
{
  _id: ObjectId,
  orderId: String (unique),
  userId: ObjectId,
  items: [{ name, price, quantity, image }],
  total: Number,
  status: String (Pending|Completed|Cancelled),
  deliveryAddress: String,
  date: Date,
  formattedDate: String,
  notes: String
}
```

### Cart Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (unique),
  items: [{ name, price, quantity, image }],
  total: Number,
  updatedAt: Date
}
```

## Security Features

1. **Password Hashing**: Passwords are hashed with bcrypt (salt rounds: 10)
2. **JWT Authentication**: Secure token-based authentication
3. **CORS**: Cross-origin requests configured
4. **Input Validation**: Express-validator for request validation
5. **User Data**: Passwords excluded from JSON responses

## Troubleshooting

### MongoDB Connection Failed
- Ensure MongoDB is running
- Check connection string in `.env`
- For Atlas: whitelist IP address and check credentials

### CORS Errors
- Ensure frontend and backend have matching CORS configuration
- Frontend should be at `http://localhost` and backend at `http://localhost:5000`

### Token Expired
- JWT tokens expire in 7 days
- User needs to login again to get new token
- Consider implementing token refresh logic

### Port Already in Use
- Change `PORT` in `.env` file
- Or kill process using the port

## Next Steps

1. ✅ MongoDB configured
2. ✅ Backend API created
3. ✅ Authentication implemented
4. 📝 Complete frontend integration in script.js
5. 📝 Add error handling and loading states
6. 📝 Deploy to production

## Production Checklist

- [ ] Change `JWT_SECRET` to a strong random value
- [ ] Use MongoDB Atlas for cloud database
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS
- [ ] Add rate limiting
- [ ] Implement CORS whitelist properly
- [ ] Add input sanitization
- [ ] Set up error logging
- [ ] Configure backups
- [ ] Add API documentation (Swagger/OpenAPI)

## Support & Resources

- MongoDB Documentation: https://docs.mongodb.com/
- Express.js Documentation: https://expressjs.com/
- Mongoose Documentation: https://mongoosejs.com/
- JWT Documentation: https://jwt.io/

---

**Created on**: December 4, 2024
**Stack**: Node.js + Express + MongoDB + JWT
