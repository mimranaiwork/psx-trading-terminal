import { useSelector } from 'react-redux'

export default function PortfolioBar() {
  const portfolio = useSelector(s => s.portfolio)

  const metrics = [
    { label: 'EQUITY', val: `₨ ${(portfolio.equity / 1000000).toFixed(2)}M`, color: 'text-text-primary' },
    { label: 'DAILY P&L', val: `+₨ ${(portfolio.dailyPnL / 1000).toFixed(1)}K`, color: 'text-accent-green' },
    { label: 'UNREALIZED', val: `+₨ ${(portfolio.unrealizedPnL / 1000).toFixed(1)}K`, color: 'text-accent-green' },
    { label: 'EXPOSURE', val: `${portfolio.exposure}%`, color: portfolio.exposure > 80 ? 'text-accent-red' : 'text-warning' },
    { label: 'VaR (1D)', val: `₨ ${(portfolio.var1Day / 1000).toFixed(0)}K`, color: 'text-text-primary' },
    { label: 'MAX DD', val: `${portfolio.maxDrawdown}%`, color: 'text-accent-red' },
    { label: 'SHARPE', val: portfolio.sharpeRatio.toFixed(2), color: 'text-accent-green' },
    { label: 'BETA', val: portfolio.beta.toFixed(2), color: 'text-text-primary' },
  ]

  return (
    <div className="flex items-center gap-0 border-t border-border bg-panel" style={{ height: 40, minHeight: 40 }}>
      {metrics.map(({ label, val, color }, i) => (
        <div key={label} className={`flex items-center gap-2 px-4 py-1 ${i < metrics.length - 1 ? 'border-r border-border' : ''}`}>
          <span className="text-text-secondary mono" style={{ fontSize: 9 }}>{label}</span>
          <span className={`mono text-xs font-semibold ${color}`}>{val}</span>
        </div>
      ))}

      {/* Order status */}
      <div className="flex items-center gap-3 ml-auto px-4 border-l border-border">
        <span className="text-text-secondary mono" style={{ fontSize: 9 }}>ORDERS</span>
        <span className="text-accent-green mono text-xs">2 FILLED</span>
        <span className="text-warning mono text-xs">1 PENDING</span>
        <span className="text-accent-red mono text-xs">1 REJECTED</span>
      </div>
    </div>
  )
}
