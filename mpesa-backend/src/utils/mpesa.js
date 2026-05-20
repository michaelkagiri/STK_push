// src/utils/mpesa.js
const axios = require('axios');
const config = require('../config/mpesa');
const logger = require('./logger');

/**
 * Generate Daraja OAuth access token
 */
const getAccessToken = async () => {
  const auth = Buffer.from(`${config.consumerKey}:${config.consumerSecret}`).toString('base64');

  const response = await axios.get(`${config.baseUrl}${config.endpoints.auth}`, {
    headers: { Authorization: `Basic ${auth}` },
  });

  logger.debug('Access token generated successfully');
  return response.data.access_token;
};

/**
 * Generate STK push password and timestamp
 */
const generatePassword = () => {
  const timestamp = new Date()
    .toISOString()
    .replace(/[^0-9]/g, '')
    .slice(0, 14); // YYYYMMDDHHmmss

  const raw = `${config.shortCode}${config.passkey}${timestamp}`;
  const password = Buffer.from(raw).toString('base64');

  return { password, timestamp };
};

/**
 * Normalize phone number to 2547XXXXXXXX format
 */
const normalizePhone = (phone) => {
  const cleaned = String(phone).replace(/\D/g, ''); // strip non-digits

  if (cleaned.startsWith('254') && cleaned.length === 12) return cleaned;
  if (cleaned.startsWith('0') && cleaned.length === 10) return `254${cleaned.slice(1)}`;
  if (cleaned.startsWith('7') && cleaned.length === 9) return `254${cleaned}`;

  throw new Error(
    `Invalid phone number format: ${phone}. Expected 07XXXXXXXX or 2547XXXXXXXX`
  );
};

/**
 * Initiate STK Push to customer's phone
 * @param {string} phone - Customer phone number
 * @param {number} amount - Amount in KES (must be integer)
 * @param {string} accountRef - Account reference (e.g. order ID)
 * @param {string} description - Transaction description
 */
const initiateSTKPush = async (phone, amount, accountRef = 'Payment', description = 'Payment') => {
  const token = await getAccessToken();
  const { password, timestamp } = generatePassword();
  const formattedPhone = normalizePhone(phone);

  const payload = {
    BusinessShortCode: config.shortCode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline', // use 'CustomerBuyGoodsOnline' for Till number
    Amount: Math.round(amount),               // must be whole number
    PartyA: formattedPhone,
    PartyB: config.shortCode,
    PhoneNumber: formattedPhone,
    CallBackURL: config.callbackUrl,
    AccountReference: accountRef,
    TransactionDesc: description,
  };

  logger.info('Initiating STK Push', {
    phone: formattedPhone,
    amount,
    accountRef,
  });

  const response = await axios.post(
    `${config.baseUrl}${config.endpoints.stkPush}`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  return response.data;
};

/**
 * Query STK Push transaction status
 * @param {string} checkoutRequestId - CheckoutRequestID from STK push response
 */
const querySTKPush = async (checkoutRequestId) => {
  const token = await getAccessToken();
  const { password, timestamp } = generatePassword();

  const payload = {
    BusinessShortCode: config.shortCode,
    Password: password,
    Timestamp: timestamp,
    CheckoutRequestID: checkoutRequestId,
  };

  logger.info('Querying STK Push status', { checkoutRequestId });

  const response = await axios.post(
    `${config.baseUrl}${config.endpoints.stkQuery}`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    }
  );

  return response.data;
};

module.exports = { initiateSTKPush, querySTKPush, normalizePhone };
