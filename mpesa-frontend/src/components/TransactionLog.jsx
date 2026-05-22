// src/components/TransactionLog.jsx
import { useState, useEffect } from 'react'

const STATUS_COLORS = { PENDING: 'var(--amber)', SUCCESS: 'var(--green)', FAILED: 'var(--red)' }
const STATUS_BG = { PENDING: 'var(--amber-dim)', SUCCESS: 'var(--green-dim)', FAILED: 'var(--red-dim)' }

function Badge({ status }) {
  return (
    <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', letterSpacing: '0.1em', padding: '2px 8px', borderRadius: '2px', background: STATUS_BG[status] || 'var(--surface-3)', color: STATUS_COLORS[status] || 'var(--text-muted)', textTransform: 'uppercase' }}>
      {status || 'UNKNOWN'}
    </span>
  )
}

export default function TransactionLog({ onSelect }) {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(false)
  const [lastFetched, setLastFetched] = useState(null)

  const fetchTransactions = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/mpesa/transactions')
      const data = await res.json()
      if (data.success) { setTransactions(data.data || []); setLastFetched(new Date()) }
    } catch (e) { console.error('Failed to fetch transactions', e) } finally { setLoading(false) }
  }

  useEffect(() => { fetchTransactions(); const i = setInterval(fetchTransactions, 5000); return () => clearInterval(i) }, [])

  const fmt = (iso) => { if (!iso) return '—'; return new Date(iso).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) }

  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px', overflow: 'hidden', animation: 'fadeUp 0.4s ease 0.2s both' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Transaction Log</span>
          <span style={{ fontSize: '10px', background: 'var(--surface-3)', color: 'var(--text-muted)', padding: '2px 7px', borderRadius: '10px' }}>{transactions.length}</span>
          <span style={{ position: 'relative', display: 'inline-flex', width: '8px', height: '8px' }}>
            <span style={{ position: 'absolute', inset: 0, background: 'var(--green)', borderRadius: '50%', animation: 'ping 2s ease infinite', opacity: 0.4 }} />
            <span style={{ position: 'absolute', inset: '1px', background: 'var(--green)', borderRadius: '50%' }} />
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {lastFetched && <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{fmt(lastFetched.toISOString())}</span>}
          <button onClick={fetchTransactions} disabled={loading} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '2px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '11px', padding: '4px 10px', fontFamily: 'var(--font-mono)' }}>
            {loading ? '...' : '↻ Refresh'}
          </button>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>No transactions yet. Send an STK Push to get started.</div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Time', 'Phone', 'Amount', 'Reference', 'M-Pesa Ref', 'Status', ''].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: 400 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx, i) => (
                <tr key={tx.checkoutRequestId || i} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.1s', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{fmt(tx.createdAt)}</td>
                  <td style={{ padding: '12px 16px' }}>{tx.phone || '—'}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--green)' }}>{tx.amount ? `KES ${tx.amount}` : '—'}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--text-secondary)' }}>{tx.accountRef || '—'}</td>
                  <td style={{ padding: '12px 16px', color: tx.mpesaReceiptNumber ? 'var(--text-primary)' : 'var(--text-muted)' }}>{tx.mpesaReceiptNumber || '—'}</td>
                  <td style={{ padding: '12px 16px' }}><Badge status={tx.status} /></td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => onSelect(tx.checkoutRequestId)} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '2px', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '10px', padding: '3px 8px', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>Query →</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
