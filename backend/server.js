import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import paymentRoutes from "./src/routes/payments.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/payments", paymentRoutes);
app.get("/api/health", (_, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => app.listen(PORT, () => console.log(`API running on :${PORT}`)))
  .catch((e) => { console.error("DB error:", e.message); process.exit(1); });
