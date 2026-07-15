import { useSelector } from 'react-redux'

export default function PortfolioPage() {
  const portfolio = useSelector(s => s.portfolio)
  const stocks = useSelector(s => s.market.stocks)

  const positions = portfolio.positions.map(p => {
    const live = stocks.find(s => s.symbol === p.symbol)
    const currentPrice = live ? live.price : p.currentPrice
    const pnl = (currentPrice - p.avgPrice) * p.qty
    const pnlPct = ((currentPrice - p.avgPrice) / p.avgPrice) * 100
    return { ...p, currentPrice, pnl, pnlPct }
  })

  const sectors = [
    { name: 'Banks', pct: 35, color: '#4DA6FF' },
    { name: 'Oil & Gas', pct: 30, color: '#F5A524' },
    { name: 'Cement', pct: 15, color: '#9B59B6' },
    { name: 'FMCG', pct: 12, color: '#00C076' },
    { name: 'Power', pct: 8, color: '#FF4D4F' },
  ]

  return (
    <div className="flex h-full gap-1 p-1 overflow-hidden flex-col">
      {/* Top metrics */}
      <div className="flex gap-1">
        {[
          { label: 'TOTAL EQUITY', val: `₨ ${(portfolio.equity / 1000000).toFixed(2)}M`, sub: 'Portfolio Value', color: 'text-text-primary' },
          { label: 'DAILY P&L', val: `+₨ ${(portfolio.dailyPnL / 1000).toFixed(1)}K`, sub: '+1.21% Today', color: 'text-accent-green' },
          { label: 'UNREALIZED P&L', val: `+₨ ${(portfolio.unrealizedPnL / 1000).toFixed(1)}K`, sub: 'Open Positions', color: 'text-accent-green' },
          { label: 'EXPOSURE', val: `${portfolio.exposure}%`, sub: 'Net Market', color: 'text-warning' },
        ].map(({ label, val, sub, color }) => (
          <div key={label} className="panel flex-1 p-3">
            <div className="text-text-secondary mono" style={{ fontSize: 9 }}>{label}</div>
            <div className={`mono text-xl font-bold mt-1 ${color}`}>{val}</div>
            <div className="text-text-secondary mono mt-0.5" style={{ fontSize: 10 }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Middle row */}
      <div className="flex gap-1 flex-1 overflow-hidden">
        {/* Positions */}
        <div className="flex-1 panel flex flex-col overflow-hidden">
          <div className="px-4 py-2 border-b border-border">
            <span className="text-xs font-semibold text-text-secondary tracking-widest">POSITIONS</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['SYMBOL', 'QTY', 'AVG PRICE', 'CURRENT', 'P&L', 'P&L %', 'VALUE'].map(h => (
                    <th key={h} className="px-4 py-2 text-left text-text-secondary mono" style={{ fontSize: 9 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {positions.map(pos => (
                  <tr key={pos.symbol} className="border-b border-border/50 hover:bg-panel-hover transition-colors">
                    <td className="px-4 py-2 mono text-xs font-bold text-text-primary">{pos.symbol}</td>
                    <td className="px-4 py-2 mono text-xs text-text-primary">{pos.qty.toLocaleString()}</td>
                    <td className="px-4 py-2 mono text-xs text-text-secondary">{pos.avgPrice.toFixed(2)}</td>
                    <td className="px-4 py-2 mono text-xs text-text-primary">{pos.currentPrice.toFixed(2)}</td>
                    <td className={`px-4 py-2 mono text-xs font-medium ${pos.pnl >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                      {pos.pnl >= 0 ? '+' : ''}₨{(pos.pnl / 1000).toFixed(1)}K
                    </td>
                    <td className={`px-4 py-2 mono text-xs ${pos.pnlPct >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                      {pos.pnlPct >= 0 ? '+' : ''}{pos.pnlPct.toFixed(2)}%
                    </td>
                    <td className="px-4 py-2 mono text-xs text-text-primary">₨{(pos.qty * pos.currentPrice / 1000).toFixed(0)}K</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Risk + Sector */}
        <div className="flex flex-col gap-1" style={{ width: 240 }}>
          {/* Risk metrics */}
          <div className="panel p-3">
            <div className="text-text-secondary mono mb-2" style={{ fontSize: 9 }}>RISK METRICS</div>
            {[
              { label: 'VaR (1-Day)', val: `₨${(portfolio.var1Day / 1000).toFixed(0)}K`, color: 'text-warning' },
              { label: 'Max Drawdown', val: `${portfolio.maxDrawdown}%`, color: 'text-accent-red' },
              { label: 'Sharpe Ratio', val: portfolio.sharpeRatio.toFixed(2), color: 'text-accent-green' },
              { label: 'Beta vs KSE100', val: portfolio.beta.toFixed(2), color: 'text-text-primary' },
            ].map(({ label, val, color }) => (
              <div key={label} className="flex justify-between py-1.5 border-b border-border/50">
                <span className="text-text-secondary mono" style={{ fontSize: 10 }}>{label}</span>
                <span className={`mono text-xs font-semibold ${color}`}>{val}</span>
              </div>
            ))}
          </div>

          {/* Sector heatmap */}
          <div className="panel p-3 flex-1">
            <div className="text-text-secondary mono mb-2" style={{ fontSize: 9 }}>SECTOR EXPOSURE</div>
            <div className="flex flex-col gap-1.5">
              {sectors.map(({ name, pct, color }) => (
                <div key={name}>
                  <div className="flex justify-between mb-0.5">
                    <span className="mono" style={{ fontSize: 10, color }}>{name}</span>
                    <span className="mono text-xs text-text-primary">{pct}%</span>
                  </div>
                  <div className="h-4 bg-border rounded overflow-hidden">
                    <div className="h-full rounded flex items-center"
                      style={{ width: `${pct}%`, background: color, opacity: 0.7 }}>
                    </div>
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
