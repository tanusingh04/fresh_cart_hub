import express from 'express';
import { readData, writeData } from '../utils/database.js';
import { authenticate } from '../utils/auth.js';

const router = express.Router();

// Get all products
router.get('/', (req, res) => {
  try {
    const products = readData('products.json');
    res.json(products);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get product by ID
router.get('/:id', (req, res) => {
  try {
    const products = readData('products.json');
    const product = products.find(p => p.id === req.params.id);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get product by barcode
router.get('/barcode/:barcode', (req, res) => {
  try {
    const products = readData('products.json');
    const product = products.find(p => p.barcode === req.params.barcode);
    
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(product);
  } catch (error) {
    console.error('Get product by barcode error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create product (owner only)
router.post('/', authenticate, async (req, res) => {
  try {
    const isOwner = req.user.role === 'owner' || req.user.email === 'tanusng2727@gmail.com';
    if (!isOwner) {
      return res.status(403).json({ error: 'Only owners can create products' });
    }

    const { name, price, weight, image, category, barcode, stock } = req.body;

    if (!name || !price || !barcode) {
      return res.status(400).json({ error: 'Name, price, and barcode are required' });
    }

    const products = readData('products.json');
    
    // Check if product with same barcode exists
    if (products.find(p => p.barcode === barcode)) {
      return res.status(400).json({ error: 'Product with this barcode already exists' });
    }

    const newProduct = {
      id: `product-${Date.now()}`,
      name,
      price: parseFloat(price),
      weight: weight || '',
      image: image || 'https://via.placeholder.com/400',
      category: category || 'Other',
      popularity: 0,
      barcode,
      stock: parseInt(stock) || 0,
      createdAt: new Date().toISOString()
    };

    products.push(newProduct);
    writeData('products.json', products);

    res.json(newProduct);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update product (owner only)
router.put('/:id', authenticate, (req, res) => {
  try {
    const isOwner = req.user.role === 'owner' || req.user.email === 'tanusng2727@gmail.com';
    if (!isOwner) {
      return res.status(403).json({ error: 'Only owners can update products' });
    }

    const products = readData('products.json');
    const index = products.findIndex(p => p.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const { name, price, weight, image, category, stock } = req.body;
    
    products[index] = {
      ...products[index],
      ...(name && { name }),
      ...(price !== undefined && { price: parseFloat(price) }),
      ...(weight !== undefined && { weight }),
      ...(image !== undefined && { image }),
      ...(category !== undefined && { category }),
      ...(stock !== undefined && { stock: parseInt(stock) }),
      updatedAt: new Date().toISOString()
    };

    writeData('products.json', products);
    res.json(products[index]);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete product (owner only)
router.delete('/:id', authenticate, (req, res) => {
  try {
    const isOwner = req.user.role === 'owner' || req.user.email === 'tanusng2727@gmail.com';
    if (!isOwner) {
      return res.status(403).json({ error: 'Only owners can delete products' });
    }

    const products = readData('products.json');
    const filtered = products.filter(p => p.id !== req.params.id);

    if (filtered.length === products.length) {
      return res.status(404).json({ error: 'Product not found' });
    }

    writeData('products.json', filtered);
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

