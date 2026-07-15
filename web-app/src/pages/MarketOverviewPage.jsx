import { useSelector } from 'react-redux'

export default function MarketOverviewPage() {
  const stocks = useSelector(s => s.market.stocks)
  const kse100 = useSelector(s => s.market.kse100)

  const sorted = [...stocks].sort((a, b) => b.changePct - a.changePct)
  const gainers = sorted.slice(0, 4)
  const losers = sorted.slice(-4).reverse()

  const sectors = [
    { name: 'Banks', change: 1.8, stocks: ['HBL', 'UBL', 'MCB'] },
    { name: 'Oil & Gas', change: 0.9, stocks: ['OGDC', 'PPL', 'PSO'] },
    { name: 'Cement', change: -1.2, stocks: ['LUCK'] },
    { name: 'FMCG', change: 2.1, stocks: ['NESTLE'] },
    { name: 'Fertilizer', change: 2.2, stocks: ['ENGRO'] },
    { name: 'Power', change: -2.3, stocks: ['HUBC'] },
  ]

  return (
    <div className="flex h-full gap-1 p-1 overflow-hidden flex-col">
      {/* Index cards */}
      <div className="flex gap-1">
        {[
          { name: 'KSE-100', val: kse100.value.toLocaleString(), pct: kse100.changePct, color: '#00C076' },
          { name: 'KSE-30', val: '23,842', pct: 0.48, color: '#00C076' },
          { name: 'KMI-30', val: '71,234', pct: -0.21, color: '#FF4D4F' },
          { name: 'USD/PKR', val: '278.40', pct: 0.12, color: '#00C076' },
        ].map(idx => (
          <div key={idx.name} className="panel flex-1 p-3">
            <div className="text-text-secondary mono" style={{ fontSize: 9 }}>{idx.name}</div>
            <div className="mono text-xl font-bold text-text-primary mt-1">{idx.val}</div>
            <div className={`mono text-sm font-medium mt-0.5`} style={{ color: idx.color }}>
              {idx.pct >= 0 ? '+' : ''}{idx.pct}%
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 flex-1 overflow-hidden">
        {/* Sector heatmap */}
        <div className="panel flex-1 flex flex-col overflow-hidden">
          <div className="px-4 py-2 border-b border-border">
            <span className="text-xs font-semibold text-text-secondary tracking-widest">SECTOR HEATMAP</span>
          </div>
          <div className="flex-1 p-3 grid grid-cols-3 gap-2 content-start">
            {sectors.map(sector => {
              const intensity = Math.min(Math.abs(sector.change) / 3, 1)
              const bg = sector.change >= 0
                ? `rgba(0,192,118,${intensity * 0.4})`
                : `rgba(255,77,79,${intensity * 0.4})`
              const border = sector.change >= 0 ? `rgba(0,192,118,0.3)` : `rgba(255,77,79,0.3)`
              return (
                <div key={sector.name} className="rounded p-3" style={{ background: bg, border: `1px solid ${border}` }}>
                  <div className="font-semibold text-text-primary text-sm">{sector.name}</div>
                  <div className={`mono text-lg font-bold ${sector.change >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                    {sector.change >= 0 ? '+' : ''}{sector.change}%
                  </div>
                  <div className="text-text-secondary mono" style={{ fontSize: 9 }}>{sector.stocks.join(', ')}</div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Gainers & Losers */}
        <div className="flex flex-col gap-1" style={{ width: 300 }}>
          <div className="panel flex-1 flex flex-col overflow-hidden">
            <div className="px-3 py-2 border-b border-border">
              <span className="text-xs font-semibold text-accent-green tracking-widest">TOP GAINERS</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {gainers.map(s => (
                <div key={s.symbol} className="flex items-center justify-between px-3 py-2 border-b border-border/50 hover:bg-panel-hover transition-colors">
                  <div>
                    <div className="mono text-xs font-bold text-text-primary">{s.symbol}</div>
                    <div className="mono text-text-secondary" style={{ fontSize: 9 }}>{s.volume.toLocaleString()}</div>
                  </div>
                  <div className="text-right">
                    <div className="mono text-xs text-text-primary">{s.price.toFixed(2)}</div>
                    <div className="mono text-xs text-accent-green font-bold">+{s.changePct.toFixed(2)}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel flex-1 flex flex-col overflow-hidden">
            <div className="px-3 py-2 border-b border-border">
              <span className="text-xs font-semibold text-accent-red tracking-widest">TOP LOSERS</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {losers.map(s => (
                <div key={s.symbol} className="flex items-center justify-between px-3 py-2 border-b border-border/50 hover:bg-panel-hover transition-colors">
                  <div>
                    <div className="mono text-xs font-bold text-text-primary">{s.symbol}</div>
                    <div className="mono text-text-secondary" style={{ fontSize: 9 }}>{s.volume.toLocaleString()}</div>
                  </div>
                  <div className="text-right">
                    <div className="mono text-xs text-text-primary">{s.price.toFixed(2)}</div>
                    <div className="mono text-xs text-accent-red font-bold">{s.changePct.toFixed(2)}%</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
