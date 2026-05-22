// src/components/ServerStatus.jsx
import { useState, useEffect } from 'react'

export default function ServerStatus() {
  const [status, setStatus] = useState('checking') // checking | online | offline
  const [info, setInfo] = useState(null)

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch('/health', { signal: AbortSignal.timeout(3000) })
        const data = await res.json()
        setInfo(data)
        setStatus(res.ok ? 'online' : 'offline')
      } catch { setStatus('offline') }
    }
    check()
    const i = setInterval(check, 10000)
    return () => clearInterval(i)
  }, [])

  const colors = { checking: 'var(--amber)', online: 'var(--green)', offline: 'var(--red)' }
  const labels = { checking: 'Connecting...', online: 'Backend Online', offline: 'Backend Offline' }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: colors[status], display: 'inline-block', animation: status === 'online' ? 'pulse-green 2s infinite' : 'none' }} />
      <span style={{ color: colors[status] }}>{labels[status]}</span>
      {info && <span style={{ color: 'var(--text-muted)' }}>· {info.environment}</span>}
    </div>
  )
}
