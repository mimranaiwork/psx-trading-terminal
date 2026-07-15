import { useSelector } from 'react-redux'

export default function OrderBookPage() {
  const orderBook = useSelector(s => s.market.orderBook)
  const symbol = useSelector(s => s.market.selectedSymbol)
  const stocks = useSelector(s => s.market.stocks)
  const stock = stocks.find(s => s.symbol === symbol)

  const maxBidVol = Math.max(...orderBook.bids.map(b => b.volume))
  const maxAskVol = Math.max(...orderBook.asks.map(a => a.volume))
  const maxVol = Math.max(maxBidVol, maxAskVol)

  const spread = stock ? (orderBook.asks[0].price - orderBook.bids[0].price).toFixed(2) : 0

  return (
    <div className="flex h-full gap-1 p-1 overflow-hidden">
      {/* Order Book */}
      <div className="panel flex flex-col" style={{ width: 400 }}>
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <span className="text-xs font-semibold text-text-secondary tracking-widest">LEVEL 2 ORDER BOOK</span>
          <div className="flex items-center gap-2">
            <span className="mono text-xs font-bold text-text-primary">{symbol}</span>
            <div className="w-1.5 h-1.5 rounded-full bg-accent-green" style={{ animation: 'pulse-green 2s infinite' }} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Asks (reversed) */}
          <div className="px-4 pt-3">
            <div className="grid grid-cols-3 mb-2">
              {['ASKS (VOL)', 'PRICE', 'TOTAL'].map(h => (
                <span key={h} className="mono text-text-secondary" style={{ fontSize: 9 }}>{h}</span>
              ))}
            </div>
            {[...orderBook.asks].reverse().map((ask, i) => (
              <div key={i} className="relative grid grid-cols-3 py-1 hover:bg-panel-hover transition-colors">
                <div className="absolute left-0 top-0 h-full rounded"
                  style={{ width: `${(ask.volume / maxVol) * 100}%`, background: 'rgba(255,77,79,0.08)' }} />
                <span className="mono text-xs text-accent-red relative z-10">{ask.volume.toLocaleString()}</span>
                <span className="mono text-xs font-bold text-accent-red relative z-10">{ask.price.toFixed(1)}</span>
                <span className="mono text-xs text-text-secondary relative z-10">{(ask.total / 1000).toFixed(0)}K</span>
              </div>
            ))}
          </div>

          {/* Spread */}
          <div className="mx-4 my-2 py-2 border-y border-border flex items-center justify-center gap-3">
            <span className="text-text-secondary mono" style={{ fontSize: 10 }}>SPREAD</span>
            <span className="text-warning mono text-sm font-bold">{spread}</span>
            <span className="text-text-secondary mono" style={{ fontSize: 10 }}>
              ({stock ? ((+spread / stock.price) * 100).toFixed(3) : 0}%)
            </span>
          </div>

          {/* Bids */}
          <div className="px-4 pb-3">
            {orderBook.bids.map((bid, i) => (
              <div key={i} className="relative grid grid-cols-3 py-1 hover:bg-panel-hover transition-colors">
                <div className="absolute left-0 top-0 h-full rounded"
                  style={{ width: `${(bid.volume / maxVol) * 100}%`, background: 'rgba(0,192,118,0.08)' }} />
                <span className="mono text-xs text-accent-green relative z-10">{bid.volume.toLocaleString()}</span>
                <span className="mono text-xs font-bold text-accent-green relative z-10">{bid.price.toFixed(1)}</span>
                <span className="mono text-xs text-text-secondary relative z-10">{(bid.total / 1000).toFixed(0)}K</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Liquidity Visualization */}
      <div className="flex-1 panel flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <span className="text-xs font-semibold text-text-secondary tracking-widest">MARKET DEPTH</span>
        </div>
        <div className="flex-1 flex items-center justify-center p-4">
          <svg width="100%" height="300" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet">
            {/* Bid depth curve */}
            {orderBook.bids.map((bid, i) => {
              const cumulativeVol = orderBook.bids.slice(0, i + 1).reduce((a, b) => a + b.volume, 0)
              const x = 300 - (i + 1) * 50
              const y = 300 - (cumulativeVol / 25000) * 250
              return i === 0 ? null : (
                <rect key={i} x={x} y={y} width={50} height={300 - y} fill="rgba(0,192,118,0.2)" stroke="#00C076" strokeWidth="1" />
              )
            })}
            {/* Ask depth curve */}
            {orderBook.asks.map((ask, i) => {
              const cumulativeVol = orderBook.asks.slice(0, i + 1).reduce((a, b) => a + b.volume, 0)
              const x = 300 + i * 50
              const y = 300 - (cumulativeVol / 25000) * 250
              return (
                <rect key={i} x={x} y={y} width={50} height={300 - y} fill="rgba(255,77,79,0.2)" stroke="#FF4D4F" strokeWidth="1" />
              )
            })}

            {/* Center line */}
            <line x1={300} y1={0} x2={300} y2={300} stroke="#F5A524" strokeWidth="1" strokeDasharray="4,4" />
            <text x={300} y={20} textAnchor="middle" fill="#F5A524" fontSize="10" fontFamily="JetBrains Mono">
              MID {stock ? ((orderBook.bids[0].price + orderBook.asks[0].price) / 2).toFixed(2) : '—'}
            </text>
          </svg>
        </div>
      </div>
    </div>
  )
}
