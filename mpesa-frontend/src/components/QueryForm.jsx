// src/components/QueryForm.jsx
import { useState, useEffect } from 'react'

const styles = {
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px', padding: '32px', animation: 'fadeUp 0.4s ease 0.1s both' },
  label: { display: 'block', fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '8px' },
  row: { display: 'flex', gap: '12px' },
  input: { flex: 1, background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '2px', padding: '12px 14px', fontSize: '13px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', outline: 'none', transition: 'border-color 0.15s' },
  btn: { padding: '12px 20px', background: 'var(--surface-3)', color: 'var(--text-primary)', border: '1px solid var(--border-light)', borderRadius: '2px', fontSize: '11px', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', textTransform: 'uppercase', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'border-color 0.15s' },
  spinner: { width: '12px', height: '12px', border: '2px solid #ffffff20', borderTopColor: 'var(--text-primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block', marginRight: '6px', verticalAlign: 'middle' },
}

export default function QueryForm({ prefillId, onResult }) {
  const [checkoutId, setCheckoutId] = useState('')
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState(false)

  useEffect(() => { if (prefillId) setCheckoutId(prefillId) }, [prefillId])

  const handleQuery = async (e) => {
    e.preventDefault()
    if (!checkoutId.trim()) return
    setLoading(true)
    onResult(null)
    try {
      const res = await fetch('/api/mpesa/query', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ checkoutRequestId: checkoutId.trim() }) })
      const data = await res.json()
      onResult({ type: res.ok ? 'success' : 'error', data, status: res.status })
    } catch (err) {
      onResult({ type: 'error', data: { message: err.message }, status: 0 })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.card}>
      <form onSubmit={handleQuery}>
        <label style={styles.label}>Checkout Request ID</label>
        <div style={styles.row}>
          <input value={checkoutId} onChange={e => setCheckoutId(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={{ ...styles.input, borderColor: focused ? 'var(--amber)' : 'var(--border)' }} placeholder="ws_CO_..." />
          <button type="submit" disabled={loading || !checkoutId.trim()} style={{ ...styles.btn, opacity: loading ? 0.6 : 1 }}>
            {loading && <span style={styles.spinner} />}{loading ? 'Querying...' : '⟳  Query'}
          </button>
        </div>
      </form>
    </div>
  )
}
