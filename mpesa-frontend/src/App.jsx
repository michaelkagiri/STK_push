// src/App.jsx
import { useState } from 'react'
import StkPushForm from './components/StkPushForm'
import QueryForm from './components/QueryForm'
import ResponseViewer from './components/ResponseViewer'
import TransactionLog from './components/TransactionLog'
import ServerStatus from './components/ServerStatus'

const TABS = ['STK Push', 'Query', 'Transactions']

const styles = {
  app: { minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column' },
  header: {
    borderBottom: '1px solid var(--border)',
    padding: '0 40px',
    background: 'var(--surface)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '60px',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  logo: {
    fontFamily: 'var(--font-display)',
    fontSize: '18px',
    fontWeight: '700',
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    letterSpacing: '-0.02em',
  },
  logoMark: {
    width: '28px', height: '28px', borderRadius: '6px',
    background: 'var(--green)', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: '14px', fontWeight: '800',
    color: '#000', fontFamily: 'var(--font-display)',
  },
  nav: { display: 'flex', gap: '2px', background: 'var(--surface-2)', padding: '4px', borderRadius: '4px' },
  tab: {
    padding: '6px 16px', borderRadius: '2px', border: 'none',
    fontSize: '11px', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em',
    textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.15s',
  },
  main: { flex: 1, padding: '40px', maxWidth: '900px', width: '100%', margin: '0 auto' },
  sectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '22px',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginBottom: '6px',
    letterSpacing: '-0.02em',
  },
  sectionSub: {
    fontSize: '12px',
    color: 'var(--text-muted)',
    marginBottom: '24px',
    fontFamily: 'var(--font-mono)',
  },
  divider: {
    height: '1px', background: 'var(--border)', margin: '28px 0',
  },
  curlBox: {
    background: 'var(--surface-2)',
    border: '1px solid var(--border)',
    borderRadius: '4px',
    padding: '16px 20px',
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-secondary)',
    overflowX: 'auto',
    lineHeight: '1.6',
    marginTop: '24px',
  },
  curlLabel: {
    fontSize: '10px', letterSpacing: '0.1em', textTransform: 'uppercase',
    color: 'var(--text-muted)', marginBottom: '8px',
  },
}

function CurlRef({ lastCheckoutId }) {
  return (
    <div>
      <p style={styles.curlLabel}>cURL Reference</p>
      <div style={styles.curlBox}>
        <div style={{ marginBottom: '12px' }}>
          <span style={{ color: 'var(--text-muted)' }}># STK Push</span><br />
          <span style={{ color: 'var(--green)' }}>curl</span> -X POST http://localhost:3000/api/mpesa/stk-push \<br />
          {'  '}<span style={{ color: 'var(--amber)' }}>-H</span> "Content-Type: application/json" \<br />
          {'  '}<span style={{ color: 'var(--amber)' }}>-d</span> {'\'{"phone":"0712345678","amount":1,"accountRef":"Test","description":"Test payment"}\''}
        </div>
        {lastCheckoutId && (
          <div>
            <span style={{ color: 'var(--text-muted)' }}># Query status</span><br />
            <span style={{ color: 'var(--green)' }}>curl</span> -X POST http://localhost:3000/api/mpesa/query \<br />
            {'  '}<span style={{ color: 'var(--amber)' }}>-H</span> "Content-Type: application/json" \<br />
            {'  '}<span style={{ color: 'var(--amber)' }}>-d</span> {`'{"checkoutRequestId":"${lastCheckoutId}"}'`}
          </div>
        )}
      </div>
    </div>
  )
}

export default function App() {
  const [tab, setTab] = useState('STK Push')
  const [stkResult, setStkResult] = useState(null)
  const [queryResult, setQueryResult] = useState(null)
  const [lastCheckoutId, setLastCheckoutId] = useState('')

  const handleStkResult = (result) => {
    setStkResult(result)
    if (result?.data?.data?.checkoutRequestId) {
      setLastCheckoutId(result.data.data.checkoutRequestId)
    }
  }

  const handleSelectTx = (id) => {
    setLastCheckoutId(id)
    setTab('Query')
  }

  return (
    <div style={styles.app}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logo}>
          <div style={styles.logoMark}>M</div>
          M-Pesa Tester
          <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: 400 }}>STK Push</span>
        </div>
        <nav style={styles.nav}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              ...styles.tab,
              background: tab === t ? 'var(--surface)' : 'transparent',
              color: tab === t ? 'var(--text-primary)' : 'var(--text-muted)',
              borderBottom: tab === t ? '2px solid var(--green)' : '2px solid transparent',
            }}>
              {t}
            </button>
          ))}
        </nav>
        <ServerStatus />
      </header>

      {/* Main */}
      <main style={styles.main}>

        {tab === 'STK Push' && (
          <div style={{ animation: 'fadeUp 0.3s ease' }}>
            <h1 style={styles.sectionTitle}>Initiate STK Push</h1>
            <p style={styles.sectionSub}>Send a payment prompt to a Safaricom number · Sandbox mode</p>
            <StkPushForm onResult={handleStkResult} />
            {stkResult && (
              <>
                <div style={styles.divider} />
                <p style={{ ...styles.sectionSub, marginBottom: '12px' }}>Response</p>
                <ResponseViewer result={stkResult} />
                {lastCheckoutId && (
                  <div style={{ marginTop: '12px', fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span>Checkout ID: <span style={{ color: 'var(--text-secondary)' }}>{lastCheckoutId}</span></span>
                    <button onClick={() => { setTab('Query') }} style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '2px', color: 'var(--green)', cursor: 'pointer', fontSize: '10px', padding: '3px 10px', fontFamily: 'var(--font-mono)' }}>
                      Query status →
                    </button>
                  </div>
                )}
              </>
            )}
            <div style={styles.divider} />
            <CurlRef lastCheckoutId={lastCheckoutId} />
          </div>
        )}

        {tab === 'Query' && (
          <div style={{ animation: 'fadeUp 0.3s ease' }}>
            <h1 style={styles.sectionTitle}>Query Transaction</h1>
            <p style={styles.sectionSub}>Check the status of an STK Push request by Checkout Request ID</p>
            <QueryForm prefillId={lastCheckoutId} onResult={setQueryResult} />
            {queryResult && (
              <>
                <div style={styles.divider} />
                <p style={{ ...styles.sectionSub, marginBottom: '12px' }}>Response</p>
                <ResponseViewer result={queryResult} />
              </>
            )}
          </div>
        )}

        {tab === 'Transactions' && (
          <div style={{ animation: 'fadeUp 0.3s ease' }}>
            <h1 style={styles.sectionTitle}>Transaction Log</h1>
            <p style={styles.sectionSub}>Live view of all STK push requests · Auto-refreshes every 5s</p>
            <TransactionLog onSelect={handleSelectTx} />
            <div style={{ marginTop: '16px', fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}