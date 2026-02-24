import express from 'express';
import { readData, writeData } from '../utils/database.js';
import { authenticate, isOwner } from '../utils/auth.js';

const router = express.Router();

// All routes require owner authentication
router.use(authenticate);
router.use(isOwner);

// Get dashboard stats
router.get('/dashboard', (req, res) => {
  try {
    const orders = readData('orders.json');
    const products = readData('products.json');
    const users = readData('users.json');

    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const processingOrders = orders.filter(o => o.status === 'processing').length;
    const totalRevenue = orders
      .filter(o => o.status === 'delivered')
      .reduce((sum, o) => sum + o.total, 0);
    const totalProducts = products.length;
    const lowStockProducts = products.filter(p => p.stock < 10).length;

    res.json({
      stats: {
        totalOrders,
        pendingOrders,
        processingOrders,
        totalRevenue,
        totalProducts,
        lowStockProducts
      },
      recentOrders: orders.slice(-10).reverse(),
      lowStockProducts: products.filter(p => p.stock < 10)
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all orders with filters
router.get('/orders', (req, res) => {
  try {
    const orders = readData('orders.json');
    const { status, limit = 50 } = req.query;

    let filteredOrders = orders;
    if (status) {
      filteredOrders = orders.filter(o => o.status === status);
    }

    res.json(filteredOrders.slice(0, parseInt(limit)));
  } catch (error) {
    console.error('Get owner orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

