import mongoose from "mongoose";

export default mongoose.model("Payment", new mongoose.Schema({
  phone: String,
  amount: Number,
  checkoutRequestId: { type: String, index: true },
  merchantRequestId: String,
  status: { type: String, enum: ["pending", "success", "failed", "cancelled"], default: "pending" },
  receipt: String,
  resultDesc: String,
}, { timestamps: true }));
