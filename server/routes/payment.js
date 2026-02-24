import express from 'express';
import { authenticate } from '../utils/auth.js';

const router = express.Router();

// Payment routes - Cash on Delivery only
// All payments are handled as COD, no online payment processing needed

// Payment status endpoint (for order tracking)
router.get('/status/:orderId', authenticate, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { readData } = await import('../utils/database.js');
    const orders = readData('orders.json');
    const order = orders.find(o => o.id === orderId);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if user has access
    if (req.user.role !== 'owner' && order.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      orderId: order.id,
      paymentMethod: order.paymentMethod || 'cod',
      paymentStatus: order.paymentStatus || 'pending',
      amount: order.total
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({ error: 'Failed to get payment status' });
  }
});

export default router;

