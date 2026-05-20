// src/config/mpesa.js
require('dotenv').config();

const isSandbox = (process.env.MPESA_ENV || 'sandbox') === 'sandbox';

const config = {
  consumerKey: process.env.MPESA_CONSUMER_KEY,
  consumerSecret: process.env.MPESA_CONSUMER_SECRET,
  shortCode: process.env.MPESA_SHORTCODE || '174379',
  passkey: process.env.MPESA_PASSKEY,
  callbackUrl: process.env.MPESA_CALLBACK_URL,

  // Daraja API base URLs
  baseUrl: isSandbox
    ? 'https://sandbox.safaricom.co.ke'
    : 'https://api.safaricom.co.ke',

  endpoints: {
    auth: '/oauth/v1/generate?grant_type=client_credentials',
    stkPush: '/mpesa/stkpush/v1/processrequest',
    stkQuery: '/mpesa/stkpushquery/v1/query',
  },
};

// Validate required config
const required = ['consumerKey', 'consumerSecret', 'shortCode', 'passkey', 'callbackUrl'];
for (const key of required) {
  if (!config[key]) {
    console.warn(`⚠️  Warning: MPESA config missing: ${key}`);
  }
}

module.exports = config;
