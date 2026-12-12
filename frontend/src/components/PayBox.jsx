import { useRef, useState } from "react";

const API = import.meta.env.VITE_API_URL || "";
const AMOUNTS = [5, 50, 100, 200, 500]; // keep in sync with the backend

export default function PayBox() {
  const [amount, setAmount] = useState(null);
  const [phone, setPhone] = useState("");
  const [state, setState] = useState({ phase: "idle", msg: "" }); // idle | waiting | success | failed
  const timer = useRef(null);
  const busy = state.phase === "waiting";

  async function pay() {
    if (!amount) return setState({ phase: "failed", msg: "Choose an amount first." });
    setState({ phase: "waiting", msg: "Check your phone and enter your M-Pesa PIN." });
    try {
      const res = await fetch(`${API}/api/payments/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, phone }),
      });
      const data = await res.json();
      if (!res.ok) return setState({ phase: "failed", msg: data.error });
      poll(data.checkoutRequestId);
    } catch {
      setState({ phase: "failed", msg: "No connection. Check your internet and try again." });
    }
  }

  function poll(id) {
    let tries = 0;
    clearInterval(timer.current);
    timer.current = setInterval(async () => {
      tries++;
      try {
        const s = await (await fetch(`${API}/api/payments/status/${id}`)).json();
        if (s.status === "success") {
          clearInterval(timer.current);
          setState({ phase: "success", msg: `Payment received. Receipt ${s.receipt}.` });
        } else if (s.status && s.status !== "pending") {
          clearInterval(timer.current);
          setState({ phase: "failed", msg: s.status === "cancelled" ? "You cancelled the payment." : s.message || "Payment failed." });
        }
      } catch { /* keep polling */ }
      if (tries > 20) {
        clearInterval(timer.current);
        setState({ phase: "failed", msg: "No response from M-Pesa. If money left your account, keep your SMS and contact us." });
      }
    }, 3000);
  }

  return (
    <section className="card" aria-live="polite">
      <h1>Choose an amount</h1>
      <div className="amounts" role="radiogroup" aria-label="Amount in KES">
        {AMOUNTS.map((a) => (
          <button
            key={a}
            role="radio"
            aria-checked={amount === a}
            className={amount === a ? "amount on" : "amount"}
            onClick={() => setAmount(a)}
            disabled={busy}
          >
            <small>KES</small>{a}
          </button>
        ))}
      </div>

      <label htmlFor="phone">M-Pesa number</label>
      <input id="phone" inputMode="tel" placeholder="0712 345 678" value={phone}
             onChange={(e) => setPhone(e.target.value)} disabled={busy} />

      <button className="pay" onClick={pay} disabled={busy}>
        {busy ? "Waiting for PIN…" : amount ? `Pay KES ${amount}` : "Pay"}
      </button>

      {state.msg && <p className={`msg ${state.phase}`}>{state.msg}</p>}
    </section>
  );
}