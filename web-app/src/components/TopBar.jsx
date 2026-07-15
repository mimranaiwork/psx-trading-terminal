import { useSelector } from 'react-redux'
import { useState, useEffect } from 'react'

export default function TopBar({ activePage, setActivePage }) {
  const kse100 = useSelector(s => s.market.kse100)
  const marketStatus = useSelector(s => s.market.marketStatus)
  const [time, setTime] = useState(new Date())
  const [search, setSearch] = useState('')

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <header className="flex items-center justify-between px-4 py-2 border-b border-border bg-panel" style={{ height: 48, minHeight: 48 }}>
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-accent-green flex items-center justify-center">
            <span className="text-bg text-xs font-bold mono">PSX</span>
          </div>
          <span className="text-text-primary font-semibold text-sm tracking-wide">HEDGE TERMINAL</span>
          <span className="text-text-secondary text-xs mono ml-1">v2.4.1</span>
        </div>

        {/* Index */}
        <div className="flex items-center gap-2 ml-4 pl-4 border-l border-border">
          <span className="text-text-secondary text-xs">KSE100</span>
          <span className="mono text-sm font-semibold text-text-primary">{kse100.value.toLocaleString()}</span>
          <span className={`text-xs mono font-medium ${kse100.change >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
            {kse100.change >= 0 ? '+' : ''}{kse100.change.toFixed(2)} ({kse100.changePct >= 0 ? '+' : ''}{kse100.changePct}%)
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2">
        <input
          className="bg-bg border border-border rounded px-3 py-1 text-sm text-text-primary placeholder-text-secondary mono w-48 focus:outline-none focus:border-accent-green transition-colors"
          placeholder="Search symbol..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Right: Status + Time */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${marketStatus === 'OPEN' ? 'bg-accent-green' : 'bg-accent-red'}`}
            style={{ animation: marketStatus === 'OPEN' ? 'pulse-green 2s infinite' : 'none' }} />
          <span className={`text-xs font-semibold ${marketStatus === 'OPEN' ? 'text-accent-green' : 'text-accent-red'}`}>
            MARKET {marketStatus}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-text-secondary text-xs">PKT</span>
          <span className="mono text-sm text-text-primary font-medium">{time.toLocaleTimeString('en-PK')}</span>
        </div>

        <button className="relative p-1.5 text-text-secondary hover:text-warning transition-colors">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-accent-red rounded-full text-xs flex items-center justify-center text-white" style={{fontSize:8}}>3</span>
        </button>

        <div className="w-7 h-7 rounded-full bg-accent-green flex items-center justify-center text-bg text-xs font-bold">AK</div>
      </div>
    </header>
  )
}
