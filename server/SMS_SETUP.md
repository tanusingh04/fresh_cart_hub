# SMS Service Setup for OTP

The OTP system now supports multiple SMS providers. Configure one of them in your `server/.env` file.

## Option 1: MSG91 (Recommended for India)

1. Sign up at https://msg91.com
2. Get your API key from dashboard
3. Create an OTP template
4. Add to `server/.env`:
   ```env
   MSG91_API_KEY=your_api_key_here
   MSG91_TEMPLATE_ID=your_template_id
   MSG91_SENDER_ID=GSGROC
   ```

## Option 2: TextLocal (India)

1. Sign up at https://www.textlocal.in
2. Get your API key
3. Add to `server/.env`:
   ```env
   TEXTLOCAL_API_KEY=your_api_key_here
   TEXTLOCAL_SENDER=GSGROC
   ```

## Option 3: Fast2SMS (Free tier available)

1. Sign up at https://www.fast2sms.com
2. Get your API key
3. Add to `server/.env`:
   ```env
   FAST2SMS_API_KEY=your_api_key_here
   ```

## Testing Without SMS Service

If no SMS service is configured:
- OTPs will be logged to console
- In development, you can set `SHOW_OTP=true` in `.env` to see OTP in API response
- This is useful for testing

## Example .env Configuration

```env
# Choose one SMS service
MSG91_API_KEY=your_msg91_key
MSG91_TEMPLATE_ID=your_template_id
MSG91_SENDER_ID=GSGROC

# OR

TEXTLOCAL_API_KEY=your_textlocal_key
TEXTLOCAL_SENDER=GSGROC

# OR

FAST2SMS_API_KEY=your_fast2sms_key

# For development/testing
SHOW_OTP=true
NODE_ENV=development
```

## After Configuration

1. Restart backend server
2. Test OTP sending
3. Check SMS delivery
4. Verify OTP works end-to-end

## Notes

- SMS services may have costs per message
- Free tiers usually have limits
- Test thoroughly before production
- Keep API keys secure

