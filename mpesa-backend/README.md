# M-Pesa STK Push — Express.js Backend

A production-ready Express.js backend for integrating M-Pesa STK Push (Lipa Na M-Pesa Online) via the Safaricom Daraja API.

---

## Project Structure

```
mpesa-backend/
├── src/
│   ├── config/
│   │   └── mpesa.js          # Daraja API config
│   ├── controllers/
│   │   └── mpesa.controller.js  # Route handlers
│   ├── middleware/
│   │   └── errorHandler.js   # Global error handling
│   ├── routes/
│   │   └── mpesa.routes.js   # API routes
│   ├── utils/
│   │   ├── logger.js         # Winston logger
│   │   └── mpesa.js          # STK Push helper functions
│   └── index.js              # App entry point
├── logs/                     # Auto-created log files
├── .env.example
├── package.json
└── README.md
```

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
```bash
cp .env.example .env
```

Edit `.env` with your Daraja credentials:
```env
MPESA_CONSUMER_KEY=your_consumer_key
MPESA_CONSUMER_SECRET=your_consumer_secret
MPESA_SHORTCODE=174379
MPESA_PASSKEY=your_passkey
MPESA_CALLBACK_URL=https://yourdomain.com/api/mpesa/callback
MPESA_ENV=sandbox
PORT=3000
```

### 3. Run the server
```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

---

## API Endpoints

### `POST /api/mpesa/stk-push`
Sends an STK Push prompt to the customer's phone.

**Request Body:**
```json
{
  "phone": "0712345678",
  "amount": 100,
  "accountRef": "Order-001",
  "description": "Payment for Order #001"
}
```

**Success Response:**
```json
{
  "success": true,
  "message": "STK Push sent successfully. Please check your phone.",
  "data": {
    "checkoutRequestId": "ws_CO_...",
    "merchantRequestId": "...",
    "responseCode": "0",
    "customerMessage": "Success. Request accepted for processing"
  }
}
```

---

### `POST /api/mpesa/callback`
Receives payment results from Safaricom. **Must be publicly accessible (HTTPS).**

Safaricom sends a POST request to this endpoint with the payment outcome.

**Successful payment payload:**
```json
{
  "Body": {
    "stkCallback": {
      "ResultCode": 0,
      "ResultDesc": "The service request is processed successfully.",
      "CallbackMetadata": {
        "Item": [
          { "Name": "Amount", "Value": 100 },
          { "Name": "MpesaReceiptNumber", "Value": "LGR7XXXXX" },
          { "Name": "PhoneNumber", "Value": 254712345678 }
        ]
      }
    }
  }
}
```

---

### `POST /api/mpesa/query`
Check the status of an STK Push transaction.

**Request Body:**
```json
{
  "checkoutRequestId": "ws_CO_..."
}
```

---

### `GET /api/mpesa/transactions`
Returns all transactions stored in memory (dev only — secure with auth in production).

---

### `GET /health`
Health check endpoint.

---

## Phone Number Formats Supported

| Input | Normalized |
|---|---|
| `0712345678` | `254712345678` |
| `254712345678` | `254712345678` |
| `712345678` | `254712345678` |

---

## Exposing Callback in Development

Safaricom requires a public HTTPS URL for callbacks. Use [ngrok](https://ngrok.com):

```bash
# Install ngrok, then:
ngrok http 3000
```

Copy the HTTPS URL and set it as your callback:
```env
MPESA_CALLBACK_URL=https://abc123.ngrok.io/api/mpesa/callback
```

---

## Going Live

1. Switch `MPESA_ENV=production` in `.env`
2. Replace sandbox credentials with live ones from the Daraja portal
3. Ensure your callback URL is on a valid HTTPS domain
4. Replace the in-memory `transactions` Map with a real database (PostgreSQL, MongoDB, etc.)
5. Add authentication to the `/transactions` endpoint
6. Set `ALLOWED_ORIGINS` to your frontend domain

---

## Result Codes

| Code | Meaning |
|---|---|
| `0` | Success |
| `1032` | Request cancelled by user |
| `1037` | Timeout — user didn't respond |
| `1` | Insufficient funds |
| `2001` | Wrong PIN entered |
