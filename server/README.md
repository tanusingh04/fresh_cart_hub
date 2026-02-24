# Fresh Cart Hub Backend

Backend server for the Fresh Cart Hub e-commerce application.

## Features

- User authentication (JWT)
- Owner role with special privileges
- Product management with barcode support
- Order management
- Address validation with 5km delivery range
- Razorpay payment integration
- RESTful API

## Setup

1. Install dependencies:
```bash
cd server
npm install
```

2. Create a `.env` file (optional, defaults are provided):
```env
PORT=3000
JWT_SECRET=your-secret-key-change-in-production
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

3. Start the server:
```bash
npm run dev
```

The server will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Login
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `GET /api/products/barcode/:barcode` - Get product by barcode
- `POST /api/products` - Create product (owner only)
- `PUT /api/products/:id` - Update product (owner only)
- `DELETE /api/products/:id` - Delete product (owner only)

### Orders
- `GET /api/orders` - Get orders (user's own or all for owner)
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create order
- `PATCH /api/orders/:id/status` - Update order status (owner only)

### Payment
- `POST /api/payment/create-order` - Create Razorpay order
- `POST /api/payment/verify` - Verify payment

### Address
- `POST /api/address/validate` - Validate delivery address
- `GET /api/address/check/:pincode` - Check if pincode is in delivery range

### Owner
- `GET /api/owner/dashboard` - Get dashboard stats (owner only)
- `GET /api/owner/orders` - Get all orders (owner only)

## Owner Account

Default owner email: `tanusng2727@gmail.com`
Default password: `owner123`

## Data Storage

Data is stored in JSON files in the `server/data/` directory:
- `users.json` - User accounts
- `products.json` - Product catalog
- `orders.json` - Order history

## Delivery Range

The system validates delivery addresses within 5km of pincode 208007 (Kanpur, Uttar Pradesh, India).

