import express from 'express';
import { readData, writeData } from '../utils/database.js';
import { authenticate } from '../utils/auth.js';
import { validateAddress } from '../utils/address.js';

const router = express.Router();

// Get all orders (owner sees all, customer sees only their own)
router.get('/', authenticate, (req, res) => {
  try {
    const orders = readData('orders.json');
    
    if (req.user.role === 'owner') {
      res.json(orders);
    } else {
      const userOrders = orders.filter(o => o.userId === req.user.id);
      res.json(userOrders);
    }
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get order by ID
router.get('/:id', authenticate, (req, res) => {
  try {
    const orders = readData('orders.json');
    const order = orders.find(o => o.id === req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    // Check if user has access to this order
    if (req.user.role !== 'owner' && order.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create order
router.post('/', authenticate, (req, res) => {
  try {
    const { items, address, paymentMethod } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items are required' });
    }

    if (!address) {
      return res.status(400).json({ error: 'Address is required' });
    }

    // Validate address and delivery range
    const addressValidation = validateAddress(address);
    if (!addressValidation.valid) {
      return res.status(400).json({ 
        error: `Delivery not available. Address is ${addressValidation.distanceKm}km away. We only deliver within 5km of pincode 208007.`,
        distance: addressValidation.distanceKm
      });
    }

    // Validate products and calculate total
    const products = readData('products.json');
    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const product = products.find(p => p.id === item.id);
      if (!product) {
        return res.status(400).json({ error: `Product ${item.id} not found` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      }
      
      orderItems.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        weight: product.weight,
        image: product.image
      });
      
      total += product.price * item.quantity;
    }

    // Create order
    const newOrder = {
      id: `order-${Date.now()}`,
      userId: req.user.id,
      items: orderItems,
      address,
      total,
      status: 'pending',
      paymentMethod: paymentMethod || 'cod',
      paymentStatus: paymentMethod === 'online' ? 'pending' : 'cod',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Update product stock
    for (const item of items) {
      const productIndex = products.findIndex(p => p.id === item.id);
      if (productIndex !== -1) {
        products[productIndex].stock -= item.quantity;
      }
    }
    writeData('products.json', products);

    // Save order
    const orders = readData('orders.json');
    orders.push(newOrder);
    writeData('orders.json', orders);

    res.json(newOrder);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update order status
router.patch('/:id/status', authenticate, (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const orders = readData('orders.json');
    const index = orders.findIndex(o => o.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orders[index];
    const isOwner = req.user.role === 'owner' || req.user.email === 'tanusng2727@gmail.com';
    const isOrderOwner = order.userId === req.user.id;

    // Check permissions
    if (status === 'cancelled') {
      // Customers can cancel their own orders before delivery (pending, processing, shipped)
      // Owners can cancel any order
      if (!isOwner && !isOrderOwner) {
        return res.status(403).json({ error: 'Access denied' });
      }
      if (!isOwner && order.status !== 'pending' && order.status !== 'processing' && order.status !== 'shipped') {
        return res.status(400).json({ error: 'Can only cancel orders before delivery' });
      }
    } else {
      // Only owners can update to other statuses
      if (!isOwner) {
        return res.status(403).json({ error: 'Only owners can update order status' });
      }
    }

    // If cancelling, restore product stock
    if (status === 'cancelled' && order.status !== 'cancelled') {
      const products = readData('products.json');
      for (const item of order.items) {
        const productIndex = products.findIndex(p => p.id === item.id);
        if (productIndex !== -1) {
          products[productIndex].stock += item.quantity;
        }
      }
      writeData('products.json', products);
    }

    orders[index].status = status;
    orders[index].updatedAt = new Date().toISOString();
    writeData('orders.json', orders);

    res.json(orders[index]);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Request return/refund (customer only, for delivered orders)
router.post('/:id/return', authenticate, (req, res) => {
  try {
    const { reason, items } = req.body;
    const isOwner = req.user.role === 'owner' || req.user.email === 'tanusng2727@gmail.com';
    
    if (isOwner) {
      return res.status(403).json({ error: 'Owners cannot request returns' });
    }

    if (!reason) {
      return res.status(400).json({ error: 'Reason is required' });
    }

    const orders = readData('orders.json');
    const index = orders.findIndex(o => o.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orders[index];

    // Check if user owns this order
    if (order.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check if order is delivered
    if (order.status !== 'delivered') {
      return res.status(400).json({ error: 'Can only return delivered orders' });
    }

    // Check if already returned/refunded
    if (order.returnStatus === 'returned' || order.returnStatus === 'refunded') {
      return res.status(400).json({ error: 'Return/refund already processed' });
    }

    // Update order with return request
    orders[index].returnStatus = 'pending';
    orders[index].returnReason = reason;
    orders[index].returnDescription = req.body.description || '';
    orders[index].returnItems = items || order.items;
    orders[index].returnRequestedAt = new Date().toISOString();
    orders[index].updatedAt = new Date().toISOString();
    
    writeData('orders.json', orders);

    res.json({
      message: 'Return/refund request submitted successfully',
      order: orders[index]
    });
  } catch (error) {
    console.error('Return request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

