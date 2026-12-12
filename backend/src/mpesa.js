import axios from "axios";

const BASE = process.env.MPESA_ENV === "production"
  ? "https://api.safaricom.co.ke"
  : "https://sandbox.safaricom.co.ke";

export async function getToken() {
  const auth = Buffer.from(`${process.env.CONSUMER_KEY}:${process.env.CONSUMER_SECRET}`).toString("base64");
  const { data } = await axios.get(`${BASE}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${auth}` },
  });
  return data.access_token;
}

const timestamp = () => new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);

// 07XXXXXXXX, 01XXXXXXXX, +254... -> 2547XXXXXXXX (null if invalid)
export function normalizePhone(input) {
  const p = String(input || "").replace(/\s+/g, "").replace(/^\+/, "");
  if (/^0[17]\d{8}$/.test(p)) return "254" + p.slice(1);
  if (/^254[17]\d{8}$/.test(p)) return p;
  return null;
}

export async function stkPush({ phone, amount, reference }) {
  const token = await getToken();
  const ts = timestamp();
  const password = Buffer.from(process.env.SHORTCODE + process.env.PASSKEY + ts).toString("base64");

  const { data } = await axios.post(`${BASE}/mpesa/stkpush/v1/processrequest`, {
    BusinessShortCode: process.env.SHORTCODE,
    Password: password,
    Timestamp: ts,
    TransactionType: process.env.TRANSACTION_TYPE,
    Amount: amount,
    PartyA: phone,
    PartyB: process.env.PARTY_B,
    PhoneNumber: phone,
    CallBackURL: process.env.CALLBACK_URL,
    AccountReference: reference,
    TransactionDesc: "Payment",
  }, { headers: { Authorization: `Bearer ${token}` } });
  return data;
}
