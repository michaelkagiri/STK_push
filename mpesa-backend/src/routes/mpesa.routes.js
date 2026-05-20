// src/routes/mpesa.routes.js
const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { stkPush, callback, query, getTransactions } = require('../controllers/mpesa.controller');

// Rate limit STK push requests (max 10 per minute per IP)
const stkLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// @route  POST /api/mpesa/stk-push
// @desc   Initiate STK Push to customer's phone
router.post('/stk-push', stkLimiter, stkPush);

// @route  POST /api/mpesa/callback
// @desc   Safaricom callback — receives payment result
// Note: This must be publicly accessible (no auth middleware)
router.post('/callback', callback);

// @route  POST /api/mpesa/query
// @desc   Query status of an STK push transaction
router.post('/query', query);

// @route  GET /api/mpesa/transactions
// @desc   List all transactions (dev/admin use only — add auth in production)
router.get('/transactions', getTransactions);

module.exports = router;
