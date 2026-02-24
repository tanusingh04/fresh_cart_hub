import express from 'express';
import { validateAddress, isWithinDeliveryRange } from '../utils/address.js';
import { authenticate } from '../utils/auth.js';

const router = express.Router();

// Validate address
router.post('/validate', authenticate, (req, res) => {
  try {
    const { pincode, latitude, longitude, address } = req.body;

    if (!pincode && !latitude && !longitude) {
      return res.status(400).json({ error: 'Pincode or coordinates are required' });
    }

    const validation = validateAddress({
      pincode,
      latitude,
      longitude,
      ...address
    });

    res.json(validation);
  } catch (error) {
    console.error('Validate address error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Check if pincode is within delivery range
router.get('/check/:pincode', (req, res) => {
  try {
    const { pincode } = req.params;
    const valid = isWithinDeliveryRange(pincode);
    
    res.json({
      pincode,
      valid,
      message: valid 
        ? 'Delivery available at this location' 
        : 'Delivery not available. We only deliver within 5km of pincode 208007.'
    });
  } catch (error) {
    console.error('Check pincode error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;

