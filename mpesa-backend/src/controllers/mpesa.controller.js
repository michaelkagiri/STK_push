// src/controllers/mpesa.controller.js
const { v4: uuidv4 } = require('uuid');
const { initiateSTKPush, querySTKPush } = require('../utils/mpesa');
const logger = require('../utils/logger');

// In-memory transaction store (replace with a real DB in production)
const transactions = new Map();

/**
 * POST /api/mpesa/stk-push
 * Initiates an STK push payment request
 */
const stkPush = async (req, res) => {
  try {
    const { phone, amount, accountRef, description } = req.body;

    // Validate required fields
    if (!phone || !amount) {
      return res.status(400).json({
        success: false,
        message: 'phone and amount are required',
      });
    }

    if (isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'amount must be a positive number',
      });
    }

    const orderId = uuidv4(); // Generate a unique transaction reference

    const result = await initiateSTKPush(
      phone,
      Number(amount),
      accountRef || `Order-${orderId.slice(0, 8)}`,
      description || 'Payment'
    );

    // Store pending transaction
    if (result.ResponseCode === '0') {
      transactions.set(result.CheckoutRequestID, {
        checkoutRequestId: result.CheckoutRequestID,
        merchantRequestId: result.MerchantRequestID,
        phone,
        amount: Number(amount),
        accountRef,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      });

      logger.info('STK Push initiated', {
        checkoutRequestId: result.CheckoutRequestID,
        phone,
        amount,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'STK Push sent successfully. Please check your phone.',
      data: {
        checkoutRequestId: result.CheckoutRequestID,
        merchantRequestId: result.MerchantRequestID,
        responseCode: result.ResponseCode,
        responseDescription: result.ResponseDescription,
        customerMessage: result.CustomerMessage,
      },
    });
  } catch (error) {
    logger.error('STK Push failed', {
      error: error.message,
      response: error.response?.data,
    });

    return res.status(500).json({
      success: false,
      message: 'Failed to initiate STK Push',
      error: error.response?.data || error.message,
    });
  }
};

/**
 * POST /api/mpesa/callback
 * Receives payment result from Safaricom (must be publicly accessible)
 */
const callback = async (req, res) => {
  try {
    const { Body } = req.body;

    if (!Body?.stkCallback) {
      logger.warn('Invalid callback payload received', { body: req.body });
      return res.status(400).json({ ResultCode: 1, ResultDesc: 'Invalid payload' });
    }

    const { MerchantRequestID, CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } =
      Body.stkCallback;

    const existing = transactions.get(CheckoutRequestID) || {};

    if (ResultCode === 0) {
      // Payment successful — extract metadata
      const items = CallbackMetadata?.Item || [];
      const getValue = (name) => items.find((i) => i.Name === name)?.Value;

      const paymentData = {
        ...existing,
        status: 'SUCCESS',
        mpesaReceiptNumber: getValue('MpesaReceiptNumber'),
        amount: getValue('Amount'),
        phoneNumber: getValue('PhoneNumber'),
        transactionDate: getValue('TransactionDate'),
        balance: getValue('Balance'),
        resultDesc: ResultDesc,
        completedAt: new Date().toISOString(),
      };

      transactions.set(CheckoutRequestID, paymentData);

      logger.info('Payment successful', {
        checkoutRequestId: CheckoutRequestID,
        mpesaRef: paymentData.mpesaReceiptNumber,
        amount: paymentData.amount,
      });

      // TODO: Update your database, fulfill order, send receipt email, etc.
    } else {
      // Payment failed or cancelled
      transactions.set(CheckoutRequestID, {
        ...existing,
        status: 'FAILED',
        resultCode: ResultCode,
        resultDesc: ResultDesc,
        failedAt: new Date().toISOString(),
      });

      logger.warn('Payment failed or cancelled', {
        checkoutRequestId: CheckoutRequestID,
        resultCode: ResultCode,
        resultDesc: ResultDesc,
      });
    }

    // Always respond with 200 to acknowledge receipt
    return res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (error) {
    logger.error('Callback processing error', { error: error.message });
    return res.status(200).json({ ResultCode: 0, ResultDesc: 'Accepted' }); // still ack
  }
};

/**
 * POST /api/mpesa/query
 * Query the status of an STK push transaction
 */
const query = async (req, res) => {
  try {
    const { checkoutRequestId } = req.body;

    if (!checkoutRequestId) {
      return res.status(400).json({
        success: false,
        message: 'checkoutRequestId is required',
      });
    }

    // Check local store first
    const local = transactions.get(checkoutRequestId);

    // Also query Safaricom for live status
    const result = await querySTKPush(checkoutRequestId);

    return res.status(200).json({
      success: true,
      data: {
        ...result,
        localRecord: local || null,
      },
    });
  } catch (error) {
    logger.error('Query failed', { error: error.message });
    return res.status(500).json({
      success: false,
      message: 'Failed to query transaction',
      error: error.response?.data || error.message,
    });
  }
};

/**
 * GET /api/mpesa/transactions
 * Returns all transactions (for demo/dev; protect this in production)
 */
const getTransactions = (req, res) => {
  const all = Array.from(transactions.values()).sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return res.status(200).json({
    success: true,
    count: all.length,
    data: all,
  });
};

module.exports = { stkPush, callback, query, getTransactions };
