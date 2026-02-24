import express from 'express';
import { readData, writeData } from '../utils/database.js';

const router = express.Router();

// SMS Service Integration
const sendSMS = async (phone, otp) => {
  const cleanPhone = phone.replace(/\D/g, '');
  const phoneWithCountryCode = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
  
  // Option 1: MSG91 (Recommended for India)
  if (process.env.MSG91_API_KEY) {
    try {
      const response = await fetch('https://control.msg91.com/api/v5/flow/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'authkey': process.env.MSG91_API_KEY
        },
        body: JSON.stringify({
          template_id: process.env.MSG91_TEMPLATE_ID || 'your_template_id',
          sender: process.env.MSG91_SENDER_ID || 'GSGROC',
          short_url: '1',
          mobiles: phoneWithCountryCode,
          otp: otp
        })
      });
      
      const data = await response.json();
      if (data.type === 'success') {
        return true;
      }
    } catch (error) {
      console.error('MSG91 SMS error:', error);
    }
  }
  
  // Option 2: TextLocal (Alternative for India)
  if (process.env.TEXTLOCAL_API_KEY) {
    try {
      const response = await fetch('https://api.textlocal.in/send/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          apikey: process.env.TEXTLOCAL_API_KEY,
          numbers: phoneWithCountryCode,
          message: `Your GS Grocery OTP is ${otp}. Valid for 10 minutes. Do not share this OTP.`,
          sender: process.env.TEXTLOCAL_SENDER || 'GSGROC'
        })
      });
      
      const data = await response.json();
      if (data.status === 'success') {
        return true;
      }
    } catch (error) {
      console.error('TextLocal SMS error:', error);
    }
  }
  
  // Option 3: Fast2SMS (Free tier available)
  if (process.env.FAST2SMS_API_KEY) {
    try {
      const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': process.env.FAST2SMS_API_KEY
        },
        body: JSON.stringify({
          route: 'otp',
          variables_values: otp,
          numbers: phoneWithCountryCode
        })
      });
      
      const data = await response.json();
      if (data.return === true) {
        return true;
      }
    } catch (error) {
      console.error('Fast2SMS error:', error);
    }
  }
  
  // Fallback: Log OTP (for development/testing)
  console.log(`[SMS] OTP for ${phoneWithCountryCode}: ${otp}`);
  console.log(`[SMS] Configure SMS service in .env to send real SMS`);
  return false;
};

// Store OTPs temporarily (in production, use Redis or database)
const otpStore = new Map();

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Send OTP (in production, integrate with SMS service like Twilio, AWS SNS, etc.)
router.post('/send', async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    // Validate phone number format (Indian format)
    const phoneRegex = /^(\+91|91|0)?[6-9]\d{9}$/;
    const cleanPhone = phone.replace(/\D/g, '');
    
    if (!phoneRegex.test(cleanPhone)) {
      return res.status(400).json({ error: 'Invalid phone number format' });
    }

    // Generate OTP
    const otp = generateOTP();
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    // Store OTP
    otpStore.set(cleanPhone, {
      otp,
      expiresAt,
      attempts: 0
    });

    // Send SMS
    const smsSent = await sendSMS(phone, otp);
    
    // Log OTP for development/testing
    console.log(`OTP for ${cleanPhone}: ${otp} (Valid for 10 minutes)`);
    
    // Return response
    if (process.env.NODE_ENV === 'development' || process.env.SHOW_OTP === 'true') {
      res.json({
        success: true,
        message: smsSent ? 'OTP sent successfully to your phone' : 'OTP generated (SMS not configured)',
        otp: process.env.SHOW_OTP === 'true' ? otp : undefined,
        smsSent
      });
    } else {
      res.json({
        success: true,
        message: smsSent ? 'OTP sent successfully to your phone' : 'OTP generated. Please check your phone.'
      });
    }
  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// Verify OTP
router.post('/verify', async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ error: 'Phone number and OTP are required' });
    }

    const cleanPhone = phone.replace(/\D/g, '');
    const storedData = otpStore.get(cleanPhone);

    if (!storedData) {
      return res.status(400).json({ error: 'OTP not found. Please request a new OTP.' });
    }

    // Check if OTP expired
    if (Date.now() > storedData.expiresAt) {
      otpStore.delete(cleanPhone);
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    // Check attempts
    if (storedData.attempts >= 5) {
      otpStore.delete(cleanPhone);
      return res.status(400).json({ error: 'Too many attempts. Please request a new OTP.' });
    }

    // Verify OTP
    if (storedData.otp !== otp) {
      storedData.attempts += 1;
      otpStore.set(cleanPhone, storedData);
      return res.status(400).json({ error: 'Invalid OTP' });
    }

    // OTP verified - remove from store
    otpStore.delete(cleanPhone);

    res.json({
      success: true,
      message: 'Phone number verified successfully'
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
});

// Cleanup expired OTPs (run periodically)
setInterval(() => {
  const now = Date.now();
  for (const [phone, data] of otpStore.entries()) {
    if (now > data.expiresAt) {
      otpStore.delete(phone);
    }
  }
}, 5 * 60 * 1000); // Every 5 minutes

export default router;

