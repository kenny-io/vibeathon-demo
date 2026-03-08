import { useState, useRef, useEffect } from 'react'
import { useWallet } from './hooks/useWallet'

// ─── Data ─────────────────────────────────────────────────────────────────────

const CHAINS = [
  { id: 1,     name: 'Ethereum',  symbol: 'ETH',  color: '#627EEA' },
  { id: 42161, name: 'Arbitrum',  symbol: 'ARB',  color: '#28A0F0' },
  { id: 10,    name: 'Optimism',  symbol: 'OP',   color: '#FF0420' },
  { id: 137,   name: 'Polygon',   symbol: 'MATIC',color: '#8247E5' },
  { id: 56,    name: 'BNB Chain', symbol: 'BNB',  color: '#F3BA2F' },
  { id: 43114, name: 'Avalanche', symbol: 'AVAX', color: '#E84142' },
  { id: 8453,  name: 'Base',      symbol: 'BASE', color: '#0052FF' },
]

const TOKENS = [
  { symbol: 'ETH',   name: 'Ethereum',       color: '#627EEA' },
  { symbol: 'USDC',  name: 'USD Coin',        color: '#2775CA' },
  { symbol: 'USDT',  name: 'Tether USD',      color: '#26A17B' },
  { symbol: 'DAI',   name: 'Dai Stablecoin',  color: '#F5AC37' },
  { symbol: 'WBTC',  name: 'Wrapped Bitcoin', color: '#F7931A' },
  { symbol: 'BNB',   name: 'BNB',             color: '#F3BA2F' },
  { symbol: 'MATIC', name: 'Polygon',         color: '#8247E5' },
  { symbol: 'ARB',   name: 'Arbitrum',        color: '#28A0F0' },
  { symbol: 'OP',    name: 'Optimism',        color: '#FF0420' },
]

// Balances are now fetched live from the wallet — see useWallet hook

const MOCK_ROUTES = [
  { protocol: 'Aggregated Route', steps: ['Uniswap V3', 'Stargate'], gas: '$1.24', time: '~25s', badge: 'BEST RATE' },
  { protocol: 'Direct Bridge',    steps: ['Hop Protocol'],           gas: '$0.89', time: '~2m',  badge: 'CHEAPEST'  },
  { protocol: 'Multi-Hop',        steps: ['Curve', 'Across'],       gas: '$1.67', time: '~15s', badge: 'FASTEST'   },
]

// ─── Small atoms ──────────────────────────────────────────────────────────────

function ChevronIcon({ open, size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none"
      style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.15s', flexShrink: 0 }}>
      <path d="M3 5L7 9L11 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ChainDot({ chain, size = 20 }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: size, height: size, borderRadius: '50%',
      background: `${chain.color}22`, border: `1.5px solid ${chain.color}55`,
      color: chain.color, fontSize: size * 0.36, fontFamily: 'var(--font-mono)',
      fontWeight: 700, flexShrink: 0, letterSpacing: '-0.03em',
    }}>
      {chain.name.slice(0, 2).toUpperCase()}
    </span>
  )
}

function TokenIcon({ token, size = 22 }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: size, height: size, borderRadius: '50%',
      background: `${token.color}20`, border: `1.5px solid ${token.color}50`,
      color: token.color, fontSize: size * 0.36, fontFamily: 'var(--font-mono)',
      fontWeight: 700, flexShrink: 0, letterSpacing: '-0.03em',
    }}>
      {token.symbol.slice(0, 2)}
    </span>
  )
}

function InfoRow({ label, value, highlight = false, accent = false }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</span>
      <span style={{
        fontSize: 12, fontFamily: 'var(--font-mono)',
        color: accent ? 'var(--accent-primary)' : highlight ? 'var(--accent-secondary)' : 'var(--text-secondary)',
        textAlign: 'right', wordBreak: 'break-all',
      }}>
        {value}
      </span>
    </div>
  )
}

// ─── Dropdowns ────────────────────────────────────────────────────────────────

function useOutsideClick(ref, cb) {
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) cb() }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [ref, cb])
}

function ChainSelector({ value, onChange, label, alignRight = false }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const chain = CHAINS.find(c => c.id === value)
  useOutsideClick(ref, () => setOpen(false))

  return (
    <div ref={ref} style={{ position: 'relative', minWidth: 0 }}>
      {label && (
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 5,
          fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {label}
        </div>
      )}
      <button onClick={() => setOpen(p => !p)} style={{
        display: 'flex', alignItems: 'center', gap: 7,
        padding: '8px 10px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
        background: open ? 'var(--bg-active)' : 'var(--bg-elevated)',
        border: `1px solid ${open ? 'var(--border-mid)' : 'var(--border-soft)'}`,
        color: 'var(--text-primary)', transition: 'all 0.15s',
        width: '100%', minWidth: 0,
      }}>
        <ChainDot chain={chain} size={18} />
        <span style={{ flex: 1, textAlign: 'left', fontSize: 13, fontWeight: 500,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {chain.name}
        </span>
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)',
          [alignRight ? 'right' : 'left']: 0,
          zIndex: 200,
          background: 'var(--bg-elevated)', border: '1px solid var(--border-mid)',
          borderRadius: 'var(--radius-md)', padding: 6, minWidth: 180, width: 'max-content',
          boxShadow: '0 8px 32px rgba(0,0,0,0.6)', animation: 'fadeUp 0.15s ease both',
        }}>
          {CHAINS.map(c => (
            <button key={c.id} onClick={() => { onChange(c.id); setOpen(false) }} style={{
              display: 'flex', alignItems: 'center', gap: 10, width: '100%',
              padding: '8px 10px', borderRadius: 8, cursor: 'pointer',
              background: c.id === value ? 'var(--bg-active)' : 'transparent',
              color: 'var(--text-primary)', transition: 'background 0.1s',
            }}
              onMouseEnter={e => { if (c.id !== value) e.currentTarget.style.background = 'var(--bg-hover)' }}
              onMouseLeave={e => { if (c.id !== value) e.currentTarget.style.background = 'transparent' }}>
              <ChainDot chain={c} size={18} />
              <span style={{ fontSize: 13, fontWeight: 500, flex: 1 }}>{c.name}</span>
              {c.id === value && <span style={{ color: 'var(--accent-green)', fontSize: 11 }}>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function TokenSelector({ value, onChange, balances = {}, showBalance = false, alignRight = false }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef(null)
  const token = TOKENS.find(t => t.symbol === value)
  useOutsideClick(ref, () => { setOpen(false); setSearch('') })

  const filtered = TOKENS.filter(t =>
    t.symbol.toLowerCase().includes(search.toLowerCase()) ||
    t.name.toLowerCase().includes(search.toLowerCase())
  )

  const formatBal = (sym) => {
    const b = balances[sym]
    if (b === null || b === undefined) return null
    const n = parseFloat(b)
    if (isNaN(n)) return null
    if (n === 0) return '0'
    return n < 0.0001 ? '<0.0001' : n.toLocaleString('en', { maximumFractionDigits: 4 })
  }

  return (
    <div ref={ref} style={{ position: 'relative', flexShrink: 0 }}>
      <button onClick={() => setOpen(p => !p)} style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '7px 9px 7px 8px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
        background: open ? 'var(--bg-active)' : 'rgba(255,255,255,0.07)',
        border: `1px solid ${open ? 'var(--border-mid)' : 'transparent'}`,
        color: 'var(--text-primary)', transition: 'all 0.15s', whiteSpace: 'nowrap',
      }}
        onMouseEnter={e => { if (!open) e.currentTarget.style.background = 'rgba(255,255,255,0.1)' }}
        onMouseLeave={e => { if (!open) e.currentTarget.style.background = 'rgba(255,255,255,0.07)' }}>
        <TokenIcon token={token} size={20} />
        <span style={{ fontSize: 14, fontWeight: 600 }}>{token.symbol}</span>
        <ChevronIcon open={open} size={12} />
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)',
          [alignRight ? 'right' : 'left']: 0,
          zIndex: 200,
          background: 'var(--bg-elevated)', border: '1px solid var(--border-mid)',
          borderRadius: 'var(--radius-md)', overflow: 'hidden', width: 230,
          boxShadow: '0 8px 32px rgba(0,0,0,0.6)', animation: 'fadeUp 0.15s ease both',
        }}>
          <div style={{ padding: '8px 8px 4px' }}>
            <input autoFocus placeholder="Search tokens…" value={search}
              onChange={e => setSearch(e.target.value)} style={{
                width: '100%', padding: '7px 10px', borderRadius: 8,
                background: 'var(--bg-surface)', border: '1px solid var(--border-soft)',
                fontSize: 12, color: 'var(--text-primary)', fontFamily: 'var(--font-ui)',
              }} />
          </div>
          <div style={{ maxHeight: 260, overflowY: 'auto', padding: '4px 8px 8px' }}>
            {filtered.map(t => {
              const bal = formatBal(t.symbol)
              return (
                <button key={t.symbol} onClick={() => { onChange(t.symbol); setOpen(false); setSearch('') }} style={{
                  display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                  padding: '8px 8px', borderRadius: 8, cursor: 'pointer',
                  background: t.symbol === value ? 'var(--bg-active)' : 'transparent',
                  color: 'var(--text-primary)', transition: 'background 0.1s',
                }}
                  onMouseEnter={e => { if (t.symbol !== value) e.currentTarget.style.background = 'var(--bg-hover)' }}
                  onMouseLeave={e => { if (t.symbol !== value) e.currentTarget.style.background = 'transparent' }}>
                  <TokenIcon token={t} size={22} />
                  <div style={{ textAlign: 'left', flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{t.symbol}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', overflow: 'hidden',
                      textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.name}</div>
                  </div>
                  {showBalance && bal !== null && (
                    <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
                      {bal}
                    </span>
                  )}
                  {t.symbol === value && <span style={{ color: 'var(--accent-green)', fontSize: 11, flexShrink: 0 }}>✓</span>}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Amount Input Block ────────────────────────────────────────────────────────

function AmountBlock({ label, token, onTokenChange, amount, onAmountChange, balances = {}, readonly = false }) {
  const rawBal = balances[token]
  const bal = rawBal !== null && rawBal !== undefined
    ? parseFloat(rawBal).toLocaleString('en', { maximumFractionDigits: 6 })
    : null
  return (
    <div style={{
      background: 'var(--bg-surface)', border: '1px solid var(--border-dim)',
      borderRadius: 'var(--radius-lg)', padding: '14px 16px',
    }}>
      {/* Label + balance row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 8, marginBottom: 10, flexWrap: 'wrap', rowGap: 4 }}>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
          letterSpacing: '0.07em', textTransform: 'uppercase', flexShrink: 0 }}>
          {label}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          {bal !== null && (
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Bal: <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{bal}</span>
            </span>
          )}
          {!readonly && bal !== null && (
            <button onClick={() => onAmountChange(rawBal || '')} style={{
              fontSize: 10, color: 'var(--accent-secondary)', fontFamily: 'var(--font-mono)',
              background: 'var(--accent-secondary-dim)', padding: '2px 5px',
              borderRadius: 3, cursor: 'pointer',
            }}>
              MAX
            </button>
          )}
        </div>
      </div>

      {/* Input + token */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        {readonly ? (
          <div style={{
            flex: 1, fontSize: 26, fontWeight: 600, fontFamily: 'var(--font-mono)',
            letterSpacing: '-0.02em', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis',
            color: amount ? 'var(--accent-green)' : 'var(--text-dim)',
          }}>
            {amount || '0.00'}
          </div>
        ) : (
          <input
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={e => onAmountChange(e.target.value)}
            style={{
              flex: 1, fontSize: 26, fontWeight: 600, background: 'none', minWidth: 0,
              fontFamily: 'var(--font-mono)', letterSpacing: '-0.02em',
              color: amount ? 'var(--text-primary)' : 'var(--text-dim)',
            }}
          />
        )}
        <TokenSelector value={token} onChange={onTokenChange} balances={balances} showBalance alignRight />
      </div>

      {amount && (
        <div style={{ marginTop: 5, fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          ≈ ${(parseFloat(amount) * 1842.34).toLocaleString('en', { maximumFractionDigits: 2 })}
        </div>
      )}
    </div>
  )
}

// ─── Route Preview ─────────────────────────────────────────────────────────────

function RoutePreview({ fromToken, toToken, fromChain, toChain, mode }) {
  const [selected, setSelected] = useState(0)
  const from = TOKENS.find(t => t.symbol === fromToken)
  const to   = TOKENS.find(t => t.symbol === toToken)
  const fc   = CHAINS.find(c => c.id === fromChain)
  const tc   = CHAINS.find(c => c.id === toChain)

  return (
    <div style={{ marginTop: 12 }}>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 10,
        fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        Available Routes
      </div>

      {MOCK_ROUTES.map((route, i) => (
        <button key={i} onClick={() => setSelected(i)} style={{
          display: 'block', width: '100%', marginBottom: 8, padding: '12px 14px',
          borderRadius: 'var(--radius-md)', cursor: 'pointer', textAlign: 'left',
          background: selected === i ? 'var(--bg-active)' : 'var(--bg-surface)',
          border: `1px solid ${selected === i ? 'var(--border-mid)' : 'var(--border-dim)'}`,
          transition: 'all 0.15s', position: 'relative', overflow: 'hidden',
        }}
          onMouseEnter={e => { if (selected !== i) e.currentTarget.style.background = 'var(--bg-hover)' }}
          onMouseLeave={e => { if (selected !== i) e.currentTarget.style.background = 'var(--bg-surface)' }}>
          {selected === i && (
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
              background: 'var(--accent-primary)', borderRadius: '0 2px 2px 0' }} />
          )}

          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap', rowGap: 4 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{route.protocol}</span>
            <span style={{
              fontSize: 9, fontFamily: 'var(--font-mono)', letterSpacing: '0.06em',
              padding: '2px 6px', borderRadius: 4, fontWeight: 700,
              background: i === 0 ? 'var(--accent-primary-dim)' : i === 1 ? 'var(--accent-secondary-dim)' : 'var(--accent-green-dim)',
              color: i === 0 ? 'var(--accent-primary)' : i === 1 ? 'var(--accent-secondary)' : 'var(--accent-green)',
            }}>
              {route.badge}
            </span>
            {selected === i && (
              <span style={{ marginLeft: 'auto', width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
                background: 'var(--accent-primary)', display: 'inline-flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 9, color: '#fff' }}>✓</span>
            )}
          </div>

          {/* Steps visual */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 10, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
              <TokenIcon token={from} size={14} />
              <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{fromToken}</span>
            </div>
            {route.steps.map((step, si) => (
              <div key={si} style={{ flex: 1, position: 'relative', borderTop: '1px dashed var(--border-soft)', margin: '0 6px', minWidth: 20 }}>
                <span style={{
                  position: 'absolute', top: '50%', left: '50%',
                  transform: 'translate(-50%, -50%)',
                  background: selected === i ? 'var(--bg-active)' : 'var(--bg-surface)',
                  padding: '1px 4px', fontSize: 9, color: 'var(--text-muted)',
                  fontFamily: 'var(--font-mono)', whiteSpace: 'nowrap', borderRadius: 3,
                }}>
                  {step}
                </span>
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
              <TokenIcon token={to} size={14} />
              <span style={{ fontSize: 10, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{toToken}</span>
            </div>
          </div>

          {/* Metadata */}
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', rowGap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Gas</span>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{route.gas}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Time</span>
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{route.time}</span>
            </div>
            {mode === 'bridge' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 'auto' }}>
                <ChainDot chain={fc} size={12} />
                <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>→</span>
                <ChainDot chain={tc} size={12} />
              </div>
            )}
          </div>
        </button>
      ))}
    </div>
  )
}

// ─── Slippage Settings ─────────────────────────────────────────────────────────

function SlippageModal({ onClose, slippage, setSlippage }) {
  const [custom, setCustom] = useState('')
  const presets = ['0.1', '0.5', '1.0']

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 300,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(4,6,15,0.85)', backdropFilter: 'blur(8px)',
      animation: 'fadeIn 0.15s ease both', padding: 16,
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: 'var(--bg-elevated)', border: '1px solid var(--border-mid)',
        borderRadius: 'var(--radius-xl)', padding: 24, width: '100%', maxWidth: 320,
        boxShadow: '0 16px 48px rgba(0,0,0,0.6)', animation: 'fadeUp 0.2s ease both',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>Transaction Settings</span>
          <button onClick={onClose} style={{ color: 'var(--text-muted)', fontSize: 20, lineHeight: 1, cursor: 'pointer' }}>×</button>
        </div>

        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10,
            fontFamily: 'var(--font-mono)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
            Slippage Tolerance
          </div>
          <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
            {presets.map(p => (
              <button key={p} onClick={() => { setSlippage(p); setCustom('') }} style={{
                flex: 1, padding: '8px 0', borderRadius: 8, fontSize: 13, fontWeight: 500,
                background: slippage === p && !custom ? 'var(--accent-primary-dim)' : 'var(--bg-surface)',
                border: `1px solid ${slippage === p && !custom ? 'var(--accent-primary)' : 'var(--border-soft)'}`,
                color: slippage === p && !custom ? 'var(--accent-primary)' : 'var(--text-secondary)',
                transition: 'all 0.15s', cursor: 'pointer',
              }}>
                {p}%
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center',
            background: 'var(--bg-surface)', border: '1px solid var(--border-soft)',
            borderRadius: 8, overflow: 'hidden' }}>
            <input placeholder="Custom" value={custom}
              onChange={e => { setCustom(e.target.value); setSlippage(e.target.value) }} style={{
                flex: 1, padding: '8px 12px', fontSize: 13, background: 'none',
                fontFamily: 'var(--font-mono)', color: 'var(--text-primary)',
              }} />
            <span style={{ padding: '8px 12px', color: 'var(--text-muted)', fontSize: 13 }}>%</span>
          </div>
        </div>

        <div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10,
            fontFamily: 'var(--font-mono)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
            Deadline
          </div>
          <div style={{ display: 'flex', alignItems: 'center',
            background: 'var(--bg-surface)', border: '1px solid var(--border-soft)',
            borderRadius: 8, overflow: 'hidden', width: 130 }}>
            <input defaultValue="20" style={{ width: 80, padding: '8px 12px', fontSize: 13,
              fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', background: 'none' }} />
            <span style={{ padding: '8px 8px 8px 0', color: 'var(--text-muted)', fontSize: 12 }}>min</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Swap Panel ───────────────────────────────────────────────────────────────

function SwapPanel({ slippage, balances }) {
  const [fromToken, setFromToken] = useState('ETH')
  const [toToken,   setToToken]   = useState('USDC')
  const [amount,    setAmount]    = useState('')
  const [showRoutes, setShowRoutes] = useState(false)

  const estimatedOut = amount ? (parseFloat(amount) * 1842.34).toFixed(2) : ''

  const flip = () => { setFromToken(toToken); setToToken(fromToken); setAmount('') }

  return (
    <div>
      <AmountBlock
        label="You Pay"
        token={fromToken}
        onTokenChange={setFromToken}
        amount={amount}
        onAmountChange={v => { setAmount(v); setShowRoutes(!!v) }}
        balances={balances}
      />

      {/* Flip */}
      <div style={{ display: 'flex', justifyContent: 'center', margin: '-2px 0', position: 'relative', zIndex: 1 }}>
        <button onClick={flip} style={{
          width: 36, height: 36, borderRadius: '50%', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          background: 'var(--bg-elevated)', border: '2px solid var(--bg-void)',
          color: 'var(--text-secondary)', fontSize: 16, cursor: 'pointer',
          transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-active)'; e.currentTarget.style.color = 'var(--accent-primary)'; e.currentTarget.style.transform = 'rotate(180deg)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-elevated)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.transform = 'rotate(0deg)' }}>
          ⇅
        </button>
      </div>

      <AmountBlock
        label="You Receive"
        token={toToken}
        onTokenChange={setToToken}
        amount={estimatedOut}
        onAmountChange={() => {}}
        balances={balances}
        readonly
      />

      {amount && (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-dim)',
          borderRadius: 'var(--radius-md)', padding: '10px 14px', marginTop: 8,
          animation: 'fadeUp 0.2s ease both' }}>
          <InfoRow label="Rate" value={`1 ${fromToken} = 1,842.34 ${toToken}`} highlight />
          <InfoRow label="Price Impact" value="< 0.01%" />
          <InfoRow label={`Min. Received`} value={`${(parseFloat(estimatedOut) * (1 - parseFloat(slippage)/100)).toFixed(2)} ${toToken}`} />
          <InfoRow label="Slippage" value={`${slippage}%`} />
          <InfoRow label="Network Fee" value="~$1.24" />
        </div>
      )}

      {showRoutes && (
        <RoutePreview fromToken={fromToken} toToken={toToken} fromChain={1} toChain={1} mode="swap" />
      )}
    </div>
  )
}

// ─── Bridge Panel ─────────────────────────────────────────────────────────────

function BridgePanel({ slippage, balances }) {
  const [fromToken, setFromToken] = useState('ETH')
  const [toToken,   setToToken]   = useState('ETH')
  const [fromChain, setFromChain] = useState(1)
  const [toChain,   setToChain]   = useState(42161)
  const [amount,    setAmount]    = useState('')
  const [showRoutes, setShowRoutes] = useState(false)

  const fc = CHAINS.find(c => c.id === fromChain)
  const tc = CHAINS.find(c => c.id === toChain)
  const estimatedOut = amount ? (parseFloat(amount) * 0.9997).toFixed(6) : ''

  const flipChains = () => { setFromChain(toChain); setToChain(fromChain); setAmount('') }

  return (
    <div>
      {/* From block */}
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-dim)',
        borderRadius: 'var(--radius-lg)', padding: '14px 16px', marginBottom: 4 }}>

        {/* Chain + token selectors */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'end', marginBottom: 14 }}>
          <ChainSelector value={fromChain} onChange={setFromChain} label="From Network" />
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 5,
              fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Token
            </div>
            <TokenSelector value={fromToken} onChange={setFromToken} balances={balances} showBalance alignRight />
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid var(--border-dim)', paddingTop: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            gap: 8, marginBottom: 8, flexWrap: 'wrap', rowGap: 4 }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
              letterSpacing: '0.07em', textTransform: 'uppercase', flexShrink: 0 }}>
              Amount
            </span>
            {balances[fromToken] !== null && balances[fromToken] !== undefined && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Bal: <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    {parseFloat(balances[fromToken]).toLocaleString('en', { maximumFractionDigits: 6 })}
                  </span>
                </span>
                <button onClick={() => setAmount(balances[fromToken] || '')} style={{
                  fontSize: 10, color: 'var(--accent-secondary)', fontFamily: 'var(--font-mono)',
                  background: 'var(--accent-secondary-dim)', padding: '2px 5px', borderRadius: 3, cursor: 'pointer',
                }}>MAX</button>
              </div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <input type="number" placeholder="0.00" value={amount}
              onChange={e => { setAmount(e.target.value); setShowRoutes(!!e.target.value) }} style={{
                flex: 1, fontSize: 26, fontWeight: 600, background: 'none', minWidth: 0,
                fontFamily: 'var(--font-mono)', letterSpacing: '-0.02em',
                color: amount ? 'var(--text-primary)' : 'var(--text-dim)',
              }} />
          </div>
          {amount && (
            <div style={{ marginTop: 5, fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              ≈ ${(parseFloat(amount) * 1842.34).toLocaleString('en', { maximumFractionDigits: 2 })}
            </div>
          )}
        </div>
      </div>

      {/* Flip button */}
      <div style={{ display: 'flex', justifyContent: 'center', margin: '-2px 0', position: 'relative', zIndex: 1 }}>
        <button onClick={flipChains} style={{
          display: 'flex', alignItems: 'center', gap: 6, padding: '5px 14px',
          borderRadius: 20, background: 'var(--bg-elevated)', border: '2px solid var(--bg-void)',
          color: 'var(--text-secondary)', fontSize: 12, cursor: 'pointer',
          transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(0,0,0,0.3)', fontFamily: 'var(--font-mono)',
        }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-active)'; e.currentTarget.style.color = 'var(--accent-primary)' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-elevated)'; e.currentTarget.style.color = 'var(--text-secondary)' }}>
          <ChainDot chain={fc} size={14} />
          <span>↓</span>
          <ChainDot chain={tc} size={14} />
        </button>
      </div>

      {/* To block */}
      <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-dim)',
        borderRadius: 'var(--radius-lg)', padding: '14px 16px', marginTop: 4 }}>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, alignItems: 'end', marginBottom: 14 }}>
          <ChainSelector value={toChain} onChange={setToChain} label="To Network" />
          <div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 5,
              fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Token
            </div>
            <TokenSelector value={toToken} onChange={setToToken} balances={balances} showBalance alignRight />
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border-dim)', paddingTop: 14 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6,
            fontFamily: 'var(--font-mono)', letterSpacing: '0.07em', textTransform: 'uppercase' }}>
            You Receive
          </div>
          <div style={{ fontSize: 26, fontWeight: 600, fontFamily: 'var(--font-mono)',
            letterSpacing: '-0.02em',
            color: estimatedOut ? 'var(--accent-green)' : 'var(--text-dim)' }}>
            {estimatedOut || '0.00'}
          </div>
          {estimatedOut && (
            <div style={{ marginTop: 4, fontSize: 12, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              ≈ ${(parseFloat(estimatedOut) * 1842.34).toLocaleString('en', { maximumFractionDigits: 2 })}
            </div>
          )}
        </div>
      </div>

      {/* Details */}
      {amount && (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-dim)',
          borderRadius: 'var(--radius-md)', padding: '10px 14px', marginTop: 8,
          animation: 'fadeUp 0.2s ease both' }}>
          <InfoRow label={`${fc.name} → ${tc.name}`} value={`${fromToken} → ${toToken}`} highlight />
          <InfoRow label="Bridge Fee" value="0.03%" />
          <InfoRow label="Min. Received" value={`${(parseFloat(estimatedOut) * (1 - parseFloat(slippage)/100)).toFixed(6)} ${toToken}`} />
          <InfoRow label="Est. Time" value="~25 seconds" />
          <InfoRow label="Source Gas" value="~$1.24" />
        </div>
      )}

      {showRoutes && (
        <RoutePreview fromToken={fromToken} toToken={toToken} fromChain={fromChain} toChain={toChain} mode="bridge" />
      )}
    </div>
  )
}

// ─── Action Button ────────────────────────────────────────────────────────────

function ActionButton({ mode, walletConnected, onConnect }) {
  if (!walletConnected) {
    return (
      <button onClick={onConnect} style={{
        width: '100%', padding: '15px', borderRadius: 'var(--radius-lg)', marginTop: 14,
        background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)',
        color: 'var(--text-secondary)', fontSize: 15, fontWeight: 600, cursor: 'pointer',
        transition: 'all 0.2s',
      }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-primary)'; e.currentTarget.style.color = 'var(--accent-primary)' }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-soft)'; e.currentTarget.style.color = 'var(--text-secondary)' }}>
        Connect Wallet to {mode === 'swap' ? 'Swap' : 'Bridge'}
      </button>
    )
  }

  return (
    <button style={{
      width: '100%', padding: '15px', borderRadius: 'var(--radius-lg)', marginTop: 14,
      background: mode === 'swap'
        ? 'linear-gradient(135deg, var(--accent-primary) 0%, #FF8C5A 100%)'
        : 'linear-gradient(135deg, var(--accent-secondary) 0%, #0099DD 100%)',
      border: '1px solid transparent', color: '#fff',
      fontSize: 15, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s', letterSpacing: '0.02em',
      boxShadow: mode === 'swap' ? 'var(--shadow-glow-orange)' : 'var(--shadow-glow-cyan)',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = mode === 'swap' ? '0 0 32px rgba(255,92,40,0.5), 0 4px 12px rgba(0,0,0,0.3)' : '0 0 32px rgba(0,212,255,0.5), 0 4px 12px rgba(0,0,0,0.3)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = mode === 'swap' ? 'var(--shadow-glow-orange)' : 'var(--shadow-glow-cyan)' }}>
      {mode === 'swap' ? '⇄  Review Swap' : '⇢  Review Bridge'}
    </button>
  )
}

// ─── Background ───────────────────────────────────────────────────────────────

function Background() {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.2 }}>
        <defs>
          <pattern id="dots" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.9" fill="rgba(255,255,255,0.3)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" />
      </svg>
      <div style={{ position: 'absolute', top: '-20%', left: '5%', width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255,92,40,0.07) 0%, transparent 70%)', filter: 'blur(40px)' }} />
      <div style={{ position: 'absolute', bottom: '-15%', right: '0%', width: 450, height: 450, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)', filter: 'blur(40px)' }} />
    </div>
  )
}

// ─── Header ───────────────────────────────────────────────────────────────────

function Header({ account, loading, balanceLoading, error, onConnect, onDisconnect, onRefresh }) {
  const shortAddr = account ? `${account.slice(0, 6)}…${account.slice(-4)}` : null

  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '14px 20px', position: 'relative', zIndex: 10,
      borderBottom: '1px solid var(--border-dim)',
      background: 'rgba(4,6,15,0.85)', backdropFilter: 'blur(12px)',
      flexWrap: 'wrap', gap: 10,
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 34, height: 34, borderRadius: 9, flexShrink: 0,
          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: 'var(--shadow-glow-orange)',
        }}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M3 3L9 9M15 3L9 9M9 9L5 15M9 9L13 15" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1 }}>Nexus</div>
          <div style={{ fontSize: 9, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)',
            letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: 1 }}>
            Swap &amp; Bridge
          </div>
        </div>
      </div>

      {/* Wallet */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {error && (
          <span style={{ fontSize: 11, color: '#FF6B6B', fontFamily: 'var(--font-mono)',
            maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {error}
          </span>
        )}

        {account && (
          <>
            {/* Address pill */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 7, padding: '6px 12px',
              borderRadius: 8, background: 'var(--bg-surface)', border: '1px solid var(--border-soft)',
            }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                background: 'var(--accent-green)', boxShadow: '0 0 6px var(--accent-green)',
                animation: 'pulse-dot 2s ease infinite' }} />
              <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                {shortAddr}
              </span>
            </div>

            {/* Refresh balances */}
            <button onClick={onRefresh} title="Refresh balances" style={{
              width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center',
              justifyContent: 'center', background: 'var(--bg-surface)',
              border: '1px solid var(--border-soft)', color: 'var(--text-muted)',
              cursor: 'pointer', transition: 'all 0.15s', fontSize: 14,
              animation: balanceLoading ? 'spin 1s linear infinite' : 'none',
            }}
              onMouseEnter={e => { e.currentTarget.style.color = 'var(--accent-secondary)'; e.currentTarget.style.borderColor = 'var(--accent-secondary)' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border-soft)' }}>
              ↻
            </button>
          </>
        )}

        <button
          onClick={account ? onDisconnect : onConnect}
          disabled={loading}
          style={{
            padding: '8px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600,
            cursor: loading ? 'wait' : 'pointer',
            background: account ? 'transparent' : 'linear-gradient(135deg, var(--accent-primary), #FF8C5A)',
            border: account ? '1px solid var(--border-soft)' : '1px solid transparent',
            color: account ? 'var(--text-secondary)' : '#fff', transition: 'all 0.2s',
            boxShadow: account ? 'none' : 'var(--shadow-glow-orange)',
            whiteSpace: 'nowrap', opacity: loading ? 0.7 : 1,
          }}>
          {loading ? 'Connecting…' : account ? 'Disconnect' : 'Connect Wallet'}
        </button>
      </div>
    </header>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  const [mode,         setMode]         = useState('swap')
  const [showSettings, setShowSettings] = useState(false)
  const [slippage,     setSlippage]     = useState('0.5')

  const wallet = useWallet()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <Background />

      <Header
        account={wallet.account}
        loading={wallet.loading}
        balanceLoading={wallet.balanceLoading}
        error={wallet.error}
        onConnect={wallet.connect}
        onDisconnect={wallet.disconnect}
        onRefresh={wallet.refreshBalances}
      />

      <main style={{
        flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '32px 16px 60px', position: 'relative', zIndex: 1,
      }}>
        <div style={{
          width: '100%', maxWidth: 460,
          animation: 'fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) both',
        }}>
          {/* Card */}
          <div style={{
            background: 'var(--bg-deep)', borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-soft)',
            boxShadow: '0 0 0 1px var(--border-dim), 0 24px 64px rgba(0,0,0,0.5)',
            position: 'relative', overflow: 'visible',
          }}>
            {/* Top accent line */}
            <div style={{
              position: 'absolute', top: -1, left: '15%', right: '15%', height: 1, pointerEvents: 'none',
              background: mode === 'swap'
                ? 'linear-gradient(90deg, transparent, var(--accent-primary), transparent)'
                : 'linear-gradient(90deg, transparent, var(--accent-secondary), transparent)',
              transition: 'background 0.4s',
            }} />

            <div style={{ padding: '20px 18px 22px' }}>
              {/* Mode toggle */}
              <div style={{
                display: 'flex', gap: 4, background: 'var(--bg-surface)',
                padding: 4, borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-dim)', marginBottom: 18,
              }}>
                {['swap', 'bridge'].map(m => (
                  <button key={m} onClick={() => setMode(m)} style={{
                    flex: 1, padding: '9px 0', borderRadius: 8, fontSize: 13,
                    fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                    textTransform: 'capitalize',
                    background: mode === m ? 'var(--bg-elevated)' : 'transparent',
                    color: mode === m ? 'var(--text-primary)' : 'var(--text-muted)',
                    border: mode === m ? '1px solid var(--border-soft)' : '1px solid transparent',
                    boxShadow: mode === m ? '0 1px 4px rgba(0,0,0,0.2)' : 'none',
                  }}>
                    {m === 'swap' ? '⇄  Swap' : '⇢  Bridge'}
                  </button>
                ))}
              </div>

              {/* Panel header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div>
                  <div style={{
                    fontFamily: 'var(--font-display)', fontSize: 22, letterSpacing: '0.04em',
                    color: mode === 'swap' ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                    lineHeight: 1, transition: 'color 0.3s',
                  }}>
                    {mode === 'swap' ? 'SWAP TOKENS' : 'BRIDGE TOKENS'}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                    {mode === 'swap' ? 'Best rate across DEXs' : 'Cross-chain transfers in seconds'}
                  </div>
                </div>
                <button onClick={() => setShowSettings(true)} style={{
                  width: 36, height: 36, borderRadius: 8, display: 'flex',
                  alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  background: 'var(--bg-surface)', border: '1px solid var(--border-dim)',
                  color: 'var(--text-muted)', fontSize: 15, cursor: 'pointer', transition: 'all 0.15s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--bg-elevated)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border-soft)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--bg-surface)'; e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border-dim)' }}
                  title="Settings">
                  ⚙
                </button>
              </div>

              {/* Active panel */}
              <div key={mode} style={{ animation: 'fadeUp 0.22s ease both' }}>
                {mode === 'swap'
                  ? <SwapPanel slippage={slippage} balances={wallet.balances} />
                  : <BridgePanel slippage={slippage} balances={wallet.balances} />
                }
              </div>

              <ActionButton mode={mode} walletConnected={wallet.isConnected} onConnect={wallet.connect} />

              <div style={{ marginTop: 14, textAlign: 'center', fontSize: 11,
                color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                Best routes across 20+ chains &amp; 30+ protocols
              </div>
            </div>
          </div>

          {/* Stats */}
          <div style={{
            display: 'flex', justifyContent: 'center', gap: 28, marginTop: 22,
            flexWrap: 'wrap', rowGap: 12,
            animation: 'fadeUp 0.4s ease 0.15s both',
          }}>
            {[
              { label: 'Total Volume', value: '$4.2B+' },
              { label: 'Chains',       value: '20+'    },
              { label: 'Protocols',    value: '30+'    },
            ].map(stat => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600,
                  color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>{stat.value}</div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2,
                  letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {showSettings && (
        <SlippageModal
          onClose={() => setShowSettings(false)}
          slippage={slippage}
          setSlippage={setSlippage}
        />
      )}
    </div>
  )
}
