import { Router } from "express";
import Payment from "../models/Payment.js";
import { stkPush, normalizePhone } from "../mpesa.js";

const router = Router();

// The server decides which amounts are valid. Keep in sync with the frontend.
const ALLOWED_AMOUNTS = [5,50, 100, 200, 500];

// Start a payment
router.post("/pay", async (req, res) => {
  try {
    const amount = Number(req.body.amount);
    const phone = normalizePhone(req.body.phone);
    if (!ALLOWED_AMOUNTS.includes(amount)) return res.status(400).json({ error: "Choose a valid amount." });
    if (!phone) return res.status(400).json({ error: "Enter a valid Safaricom number, like 0712345678." });

    const r = await stkPush({ phone, amount, reference: "PAY" + Date.now().toString().slice(-8) });
    if (r.ResponseCode !== "0") return res.status(502).json({ error: r.ResponseDescription });

    await Payment.create({
      phone, amount,
      checkoutRequestId: r.CheckoutRequestID,
      merchantRequestId: r.MerchantRequestID,
    });
    res.json({ checkoutRequestId: r.CheckoutRequestID });
  } catch (e) {
    console.error(e.response?.data || e.message);
    res.status(500).json({ error: "Could not start the payment. Try again." });
  }
});

// Safaricom calls this with the result. Answer first, then process.
router.post("/callback", async (req, res) => {
  res.json({ ResultCode: 0, ResultDesc: "Accepted" });
  try {
    const cb = req.body?.Body?.stkCallback;
    if (!cb) return;
    const payment = await Payment.findOne({ checkoutRequestId: cb.CheckoutRequestID });
    if (!payment || payment.status !== "pending") return; // unknown or already handled

    if (cb.ResultCode === 0) {
      const items = cb.CallbackMetadata?.Item || [];
      const get = (name) => items.find((i) => i.Name === name)?.Value;
      if (Number(get("Amount")) !== payment.amount) {
        payment.status = "failed";
        payment.resultDesc = "Amount mismatch";
      } else {
        payment.status = "success";
        payment.receipt = get("MpesaReceiptNumber");
      }
    } else {
      payment.status = cb.ResultCode === 1032 ? "cancelled" : "failed";
      payment.resultDesc = cb.ResultDesc;
    }
    await payment.save();
  } catch (e) { console.error(e); }
});

// Frontend polls this
router.get("/status/:id", async (req, res) => {
  const p = await Payment.findOne({ checkoutRequestId: req.params.id });
  if (!p) return res.status(404).json({ error: "Payment not found" });
  res.json({ status: p.status, receipt: p.receipt, message: p.resultDesc });
});

export default router;
