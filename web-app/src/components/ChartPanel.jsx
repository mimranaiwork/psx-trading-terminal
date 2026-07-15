import { useSelector } from 'react-redux'
import { useMemo, useState } from 'react'

function CandlestickChart({ candles, width = 600, height = 300 }) {
  if (!candles || candles.length === 0) return null

  const padding = { top: 20, right: 10, bottom: 30, left: 60 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  const prices = candles.flatMap(c => [c.high, c.low])
  const minPrice = Math.min(...prices) * 0.999
  const maxPrice = Math.max(...prices) * 1.001
  const priceRange = maxPrice - minPrice

  const display = candles.slice(-80)
  const candleWidth = Math.max(2, (chartWidth / display.length) - 2)

  const priceToY = (p) => chartHeight - ((p - minPrice) / priceRange) * chartHeight

  const priceLabels = []
  const steps = 5
  for (let i = 0; i <= steps; i++) {
    const p = minPrice + (priceRange / steps) * i
    priceLabels.push({ price: p, y: priceToY(p) })
  }

  // Volume
  const maxVol = Math.max(...display.map(c => c.volume))
  const volHeight = 40

  return (
    <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
      {/* Grid */}
      {priceLabels.map((l, i) => (
        <g key={i}>
          <line x1={padding.left} y1={padding.top + l.y} x2={width - padding.right} y2={padding.top + l.y}
            stroke="#1E2D45" strokeWidth="1" />
          <text x={padding.left - 5} y={padding.top + l.y + 4} textAnchor="end"
            fill="#8FA3BF" fontSize="9" fontFamily="JetBrains Mono, monospace">
            {l.price.toFixed(1)}
          </text>
        </g>
      ))}

      {/* Candles */}
      {display.map((c, i) => {
        const x = padding.left + (i / display.length) * chartWidth + (chartWidth / display.length) / 2
        const isGreen = c.close >= c.open
        const color = isGreen ? '#00C076' : '#FF4D4F'
        const bodyTop = priceToY(Math.max(c.open, c.close))
        const bodyBottom = priceToY(Math.min(c.open, c.close))
        const bodyHeight = Math.max(1, bodyBottom - bodyTop)

        return (
          <g key={i}>
            {/* Wick */}
            <line x1={x} y1={padding.top + priceToY(c.high)} x2={x} y2={padding.top + priceToY(c.low)}
              stroke={color} strokeWidth="1" />
            {/* Body */}
            <rect x={x - candleWidth / 2} y={padding.top + bodyTop}
              width={candleWidth} height={bodyHeight}
              fill={isGreen ? color : color} opacity={0.9} />
          </g>
        )
      })}

      {/* Volume bars */}
      {display.map((c, i) => {
        const x = padding.left + (i / display.length) * chartWidth + (chartWidth / display.length) / 2
        const isGreen = c.close >= c.open
        const volH = (c.volume / maxVol) * volHeight
        return (
          <rect key={`v${i}`}
            x={x - candleWidth / 2}
            y={height - padding.bottom - volH}
            width={candleWidth} height={volH}
            fill={isGreen ? '#00C076' : '#FF4D4F'} opacity={0.3} />
        )
      })}
    </svg>
  )
}

export default function ChartPanel() {
  const candles = useSelector(s => s.market.candles)
  const symbol = useSelector(s => s.market.selectedSymbol)
  const stocks = useSelector(s => s.market.stocks)
  const [interval, setInterval2] = useState('5m')
  const stock = stocks.find(s => s.symbol === symbol)

  const INTERVALS = ['1m', '5m', '15m', '1h', '1d']
  const INDICATORS = ['MA', 'RSI', 'VOL', 'BB']
  const [activeIndicators, setActiveIndicators] = useState(['MA', 'VOL'])

  const toggleIndicator = (ind) => {
    setActiveIndicators(prev => prev.includes(ind) ? prev.filter(i => i !== ind) : [...prev, ind])
  }

  return (
    <div className="panel flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <div className="flex items-center gap-3">
          <span className="mono text-sm font-bold text-text-primary">{symbol}</span>
          {stock && (
            <>
              <span className="mono text-lg font-bold text-text-primary">{stock.price.toFixed(2)}</span>
              <span className={`mono text-sm font-medium ${stock.changePct >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
                {stock.changePct >= 0 ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePct >= 0 ? '+' : ''}{stock.changePct.toFixed(2)}%)
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {INTERVALS.map(iv => (
              <button key={iv} onClick={() => setInterval2(iv)}
                className={`px-2 py-0.5 rounded text-xs mono transition-colors ${
                  interval === iv ? 'bg-accent-green text-bg font-semibold' : 'text-text-secondary hover:text-text-primary'
                }`}>{iv}</button>
            ))}
          </div>
          <div className="flex gap-1 ml-2 pl-2 border-l border-border">
            {INDICATORS.map(ind => (
              <button key={ind} onClick={() => toggleIndicator(ind)}
                className={`px-2 py-0.5 rounded text-xs mono transition-colors ${
                  activeIndicators.includes(ind) ? 'bg-border text-text-primary' : 'text-text-secondary'
                }`}>{ind}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="flex-1 overflow-hidden p-2">
        <CandlestickChart candles={candles} width={800} height={320} />
      </div>

      {/* Stats row */}
      {stock && (
        <div className="flex items-center gap-4 px-3 py-1.5 border-t border-border">
          {[
            { label: 'O', val: (stock.price - stock.change * 0.5).toFixed(2) },
            { label: 'H', val: (stock.price * 1.012).toFixed(2) },
            { label: 'L', val: (stock.price * 0.988).toFixed(2) },
            { label: 'C', val: stock.price.toFixed(2) },
            { label: 'VOL', val: (stock.volume / 1000000).toFixed(2) + 'M' },
          ].map(({ label, val }) => (
            <div key={label} className="flex items-center gap-1">
              <span className="text-text-secondary mono" style={{ fontSize: 10 }}>{label}</span>
              <span className="text-text-primary mono text-xs font-medium">{val}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
