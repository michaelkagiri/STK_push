// src/components/ResponseViewer.jsx

const STATUS_CONFIG = {
  success: { color: 'var(--green)', bg: 'var(--green-dim)', label: 'SUCCESS' },
  error:   { color: 'var(--red)',   bg: 'var(--red-dim)',   label: 'ERROR'   },
}

function colorizeJson(obj, indent = 0) {
  const pad = '  '.repeat(indent)
  const padInner = '  '.repeat(indent + 1)

  if (obj === null) return <span style={{ color: 'var(--red)' }}>null</span>
  if (typeof obj === 'boolean') return <span style={{ color: 'var(--amber)' }}>{String(obj)}</span>
  if (typeof obj === 'number') return <span style={{ color: '#79c0ff' }}>{obj}</span>
  if (typeof obj === 'string') return <span style={{ color: '#a5d6a7' }}>"{obj}"</span>

  if (Array.isArray(obj)) {
    if (obj.length === 0) return <span style={{ color: 'var(--text-muted)' }}>[]</span>
    return (
      <>
        {'['}
        {obj.map((item, i) => (
          <div key={i} style={{ paddingLeft: '16px' }}>
            {colorizeJson(item, indent + 1)}{i < obj.length - 1 ? ',' : ''}
          </div>
        ))}
        {pad}{']'}
      </>
    )
  }

  if (typeof obj === 'object') {
    const keys = Object.keys(obj)
    if (keys.length === 0) return <span style={{ color: 'var(--text-muted)' }}>{'{}'}</span>
    return (
      <>
        {'{'}
        {keys.map((key, i) => (
          <div key={key} style={{ paddingLeft: '16px' }}>
            <span style={{ color: '#c9b1ff' }}>"{key}"</span>
            <span style={{ color: 'var(--text-muted)' }}>: </span>
            {colorizeJson(obj[key], indent + 1)}
            {i < keys.length - 1 ? ',' : ''}
          </div>
        ))}
        {pad}{'}'}
      </>
    )
  }

  return <span>{String(obj)}</span>
}

export default function ResponseViewer({ result }) {
  if (!result) return null

  const cfg = STATUS_CONFIG[result.type] || STATUS_CONFIG.error

  return (
    <div style={{
      background: 'var(--surface)',
      border: `1px solid ${cfg.color}33`,
      borderRadius: '4px',
      overflow: 'hidden',
      animation: 'slideIn 0.3s ease both',
    }}>
      {/* Header bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        background: cfg.bg,
        borderBottom: `1px solid ${cfg.color}33`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{
            width: '8px', height: '8px', borderRadius: '50%',
            background: cfg.color,
            display: 'inline-block',
            animation: result.type === 'success' ? 'pulse-green 2s infinite' : 'none',
          }} />
          <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: cfg.color, letterSpacing: '0.1em' }}>
            {cfg.label}
          </span>
        </div>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          HTTP {result.status}
        </span>
      </div>

      {/* JSON body */}
      <div style={{
        padding: '20px 24px',
        fontSize: '13px',
        lineHeight: '1.7',
        fontFamily: 'var(--font-mono)',
        overflowX: 'auto',
        maxHeight: '400px',
        overflowY: 'auto',
        color: 'var(--text-primary)',
      }}>
        {colorizeJson(result.data)}
      </div>
    </div>
  )
}
