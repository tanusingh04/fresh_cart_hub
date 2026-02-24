# Razorpay Payment Setup Guide

To receive payments directly to your Razorpay account, you need to configure your Razorpay API keys.

## Steps to Get Your Razorpay Keys

1. **Sign up for Razorpay**
   - Go to https://razorpay.com
   - Click "Sign Up" and create your account
   - Complete the KYC verification process

2. **Get Your API Keys**
   - Log in to your Razorpay Dashboard
   - Go to **Settings** → **API Keys**
   - You'll see:
     - **Key ID** (starts with `rzp_live_` for production or `rzp_test_` for test)
     - **Key Secret** (click "Reveal" to see it)

3. **Configure in Backend**

   Create or update `server/.env` file:
   ```env
   RAZORPAY_KEY_ID=your_key_id_here
   RAZORPAY_KEY_SECRET=your_key_secret_here
   ```

   Example:
   ```env
   RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=your_secret_key_here
   ```

4. **Test vs Live Mode**

   - **Test Mode**: Use keys starting with `rzp_test_`
     - No real money transactions
     - Good for testing
     - Payments go to test account
   
   - **Live Mode**: Use keys starting with `rzp_live_`
     - Real money transactions
     - Payments go directly to your bank account
     - Requires completed KYC

5. **Restart Backend Server**

   After updating `.env`, restart the backend:
   ```bash
   cd server
   npm run dev
   ```

## How Payments Work

1. Customer selects "Online Payment" at checkout
2. Razorpay payment gateway opens
3. Customer enters payment details
4. Payment is processed by Razorpay
5. Money is transferred to your Razorpay account
6. You can withdraw to your bank account from Razorpay Dashboard

## Withdrawing Money

1. Log in to Razorpay Dashboard
2. Go to **Transfers** → **To Bank Account**
3. Add your bank account (if not already added)
4. Request withdrawal
5. Money will be transferred to your bank account (usually within 1-2 business days)

## Important Notes

- **Never share your Key Secret** publicly
- Keep your `.env` file secure and never commit it to git
- Test with test keys first before going live
- Razorpay charges a transaction fee (check their pricing page)
- Minimum transaction amount is ₹1

## Troubleshooting

- **Payment not working?**
  - Check if API keys are correct
  - Verify keys are active in Razorpay Dashboard
  - Check backend logs for errors

- **Not receiving payments?**
  - Verify you're using live keys (not test keys)
  - Check Razorpay Dashboard for transactions
  - Ensure KYC is completed

## Support

- Razorpay Support: https://razorpay.com/support
- Razorpay Docs: https://razorpay.com/docs

