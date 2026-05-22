// src/components/StkPushForm.jsx
import { useState } from 'react'

const styles = {
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: '4px',
    padding: '32px',
    animation: 'fadeUp 0.4s ease both',
  },
  label: {
    display: 'block',
    fontSize: '10px',
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: 'var(--text-secondary)',
    marginBottom: '8px',
    fontFamily: 'var(--font-mono)',
  },
  input: {
    width: '100%',
    background: 'var(--surface-2)',
    border: '1px solid var(--border)',
    borderRadius: '2px',
    padding: '12px 14px',
    fontSize: '14px',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-mono)',
    outline: 'none',
    transition: 'border-color 0.15s',
  },
  row: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  group: {
    marginBottom: '20px',
  },
  hint: {
    fontSize: '11px',
    color: 'var(--text-muted)',
    marginTop: '5px',
  },
  btn: {
    width: '100%',
    padding: '14px',
    background: 'var(--green)',
    color: '#000',
    border: 'none',
    borderRadius: '2px',
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
    fontWeight: '500',
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    transition: 'opacity 0.15s, transform 0.1s',
    marginTop: '8px',
  },
  spinner: {
    width: '14px',
    height: '14px',
    border: '2px solid #00000030',
    borderTopColor: '#000',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
    display: 'inline-block',
    marginRight: '8px',
    verticalAlign: 'middle',
  },
}

export default function StkPushForm({ onResult }) {
  const [form, setForm] = useState({
    phone: '0708374149',
    amount: '1',
    accountRef: 'TestOrder',
    description: 'Test Payment',
  })
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState(null)

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    onResult(null)

    try {
      const res = await fetch('/api/mpesa/stk-push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount),
        }),
      })
      const data = await res.json()
      onResult({ type: res.ok ? 'success' : 'error', data, status: res.status })
    } catch (err) {
      onResult({ type: 'error', data: { message: err.message }, status: 0 })
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = (name) => ({
    ...styles.input,
    borderColor: focused === name ? 'var(--green)' : 'var(--border)',
  })

  return (
    <div style={styles.card}>
      <form onSubmit={handleSubmit}>
        <div style={styles.row}>
          <div style={styles.group}>
            <label style={styles.label}>Phone Number</label>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              onFocus={() => setFocused('phone')}
              onBlur={() => setFocused(null)}
              style={inputStyle('phone')}
              placeholder="0712345678"
              required
            />
            <p style={styles.hint}>07XX or 2547XX format</p>
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Amount (KES)</label>
            <input
              name="amount"
              type="number"
              min="1"
              value={form.amount}
              onChange={handleChange}
              onFocus={() => setFocused('amount')}
              onBlur={() => setFocused(null)}
              style={inputStyle('amount')}
              placeholder="100"
              required
            />
            <p style={styles.hint}>Whole numbers only</p>
          </div>
        </div>

        <div style={styles.row}>
          <div style={styles.group}>
            <label style={styles.label}>Account Reference</label>
            <input
              name="accountRef"
              value={form.accountRef}
              onChange={handleChange}
              onFocus={() => setFocused('accountRef')}
              onBlur={() => setFocused(null)}
              style={inputStyle('accountRef')}
              placeholder="Order-001"
            />
          </div>
          <div style={styles.group}>
            <label style={styles.label}>Description</label>
            <input
              name="description"
              value={form.description}
              onChange={handleChange}
              onFocus={() => setFocused('description')}
              onBlur={() => setFocused(null)}
              style={inputStyle('description')}
              placeholder="Payment for..."
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
        >
          {loading && <span style={styles.spinner} />}
          {loading ? 'Sending STK Push...' : '▶  Initiate STK Push'}
        </button>
      </form>
    </div>
  )
}
