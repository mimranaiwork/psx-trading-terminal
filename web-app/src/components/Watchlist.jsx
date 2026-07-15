import { useSelector, useDispatch } from 'react-redux'
import { setSelectedSymbol } from '../store/store'

export default function Watchlist() {
  const stocks = useSelector(s => s.market.stocks)
  const selected = useSelector(s => s.market.selectedSymbol)
  const dispatch = useDispatch()

  return (
    <div className="panel flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <span className="text-xs font-semibold text-text-secondary tracking-widest">WATCHLIST</span>
        <span className="text-xs text-accent-green mono">{stocks.filter(s => s.changePct >= 0).length}↑ {stocks.filter(s => s.changePct < 0).length}↓</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {stocks.map(stock => (
          <button
            key={stock.symbol}
            onClick={() => dispatch(setSelectedSymbol(stock.symbol))}
            className={`w-full text-left px-3 py-2 border-b border-border/50 transition-colors ${
              selected === stock.symbol ? 'bg-accent-green/5 border-l-2 border-l-accent-green' : 'hover:bg-panel-hover'
            }`}
          >
            <div className="flex items-center justify-between mb-0.5">
              <span className="mono text-xs font-bold text-text-primary">{stock.symbol}</span>
              <span className={`mono text-xs font-semibold ${stock.changePct >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                {stock.price.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-secondary" style={{ fontSize: 10 }}>{stock.name.substring(0, 14)}</span>
              <span className={`mono text-xs ${stock.changePct >= 0 ? 'text-accent-green' : 'text-accent-red'}`}
                style={{ fontSize: 10 }}>
                {stock.changePct >= 0 ? '+' : ''}{stock.changePct.toFixed(2)}%
              </span>
            </div>

            {/* Volume bar */}
            <div className="mt-1 h-0.5 bg-border rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${stock.changePct >= 0 ? 'bg-accent-green' : 'bg-accent-red'}`}
                style={{ width: `${Math.min((stock.volume / 3400000) * 100, 100)}%`, opacity: 0.6 }}
              />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
