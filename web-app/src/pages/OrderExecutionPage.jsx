import { useState } from 'react'
import { useSelector } from 'react-redux'

export default function OrderExecutionPage() {
  const stocks = useSelector(s => s.market.stocks)
  const orders = useSelector(s => s.portfolio.orders)

  const [symbol, setSymbol] = useState('OGDC')
  const [qty, setQty] = useState(1000)
  const [price, setPrice] = useState(120.50)
  const [orderType, setOrderType] = useState('LIMIT')
  const [slippage, setSlippage] = useState(0.5)
  const [showConfirm, setShowConfirm] = useState(null)

  const stock = stocks.find(s => s.symbol === symbol)
  const exposure = (qty * price)
  const margin = exposure * 0.2

  const handleOrder = (side) => setShowConfirm(side)

  const statusColor = { FILLED: 'text-accent-green', PENDING: 'text-warning', PARTIAL: 'text-warning', REJECTED: 'text-accent-red' }
  const statusBg = { FILLED: 'bg-accent-green/10', PENDING: 'bg-warning/10', PARTIAL: 'bg-warning/10', REJECTED: 'bg-accent-red/10' }

  return (
    <div className="flex h-full gap-1 p-1 overflow-hidden">
      {/* Trade Ticket */}
      <div className="flex flex-col gap-1" style={{ width: 300 }}>
        <div className="panel p-4 flex flex-col gap-4">
          <div className="text-xs font-semibold text-text-secondary tracking-widest">ORDER TICKET</div>

          {/* Symbol */}
          <div>
            <label className="text-xs text-text-secondary mono block mb-1">SYMBOL</label>
            <select className="w-full bg-bg border border-border rounded px-3 py-2 text-sm text-text-primary mono focus:outline-none focus:border-accent-green"
              value={symbol} onChange={e => { setSymbol(e.target.value); const s = stocks.find(x => x.symbol === e.target.value); if (s) setPrice(s.price) }}>
              {stocks.map(s => <option key={s.symbol} value={s.symbol}>{s.symbol} - {s.price.toFixed(2)}</option>)}
            </select>
          </div>

          {/* Order Type */}
          <div>
            <label className="text-xs text-text-secondary mono block mb-1">ORDER TYPE</label>
            <div className="flex gap-1">
              {['MARKET', 'LIMIT', 'STOP'].map(t => (
                <button key={t} onClick={() => setOrderType(t)}
                  className={`flex-1 py-1.5 rounded text-xs mono font-medium transition-colors ${
                    orderType === t ? 'bg-accent-green text-bg' : 'bg-border text-text-secondary hover:text-text-primary'
                  }`}>{t}</button>
              ))}
            </div>
          </div>

          {/* Qty */}
          <div>
            <label className="text-xs text-text-secondary mono block mb-1">QUANTITY</label>
            <input type="number" className="w-full bg-bg border border-border rounded px-3 py-2 text-sm text-text-primary mono focus:outline-none focus:border-accent-green"
              value={qty} onChange={e => setQty(+e.target.value)} />
          </div>

          {/* Price */}
          {orderType !== 'MARKET' && (
            <div>
              <label className="text-xs text-text-secondary mono block mb-1">PRICE (PKR)</label>
              <input type="number" step="0.5" className="w-full bg-bg border border-border rounded px-3 py-2 text-sm text-text-primary mono focus:outline-none focus:border-accent-green"
                value={price} onChange={e => setPrice(+e.target.value)} />
            </div>
          )}

          {/* Slippage */}
          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs text-text-secondary mono">SLIPPAGE TOLERANCE</label>
              <span className="text-xs text-warning mono">{slippage}%</span>
            </div>
            <input type="range" min="0" max="2" step="0.1" value={slippage} onChange={e => setSlippage(+e.target.value)}
              className="w-full accent-warning" />
          </div>

          {/* Risk Preview */}
          <div className="bg-bg rounded p-3 space-y-1.5 border border-border">
            <div className="text-xs text-text-secondary mono mb-1">RISK PREVIEW</div>
            {[
              { label: 'Exposure', val: `₨ ${(exposure / 1000).toFixed(1)}K` },
              { label: 'Margin Req.', val: `₨ ${(margin / 1000).toFixed(1)}K` },
              { label: 'Max Slippage', val: `₨ ${(exposure * slippage / 100 / 1000).toFixed(1)}K` },
            ].map(({ label, val }) => (
              <div key={label} className="flex justify-between">
                <span className="text-text-secondary mono" style={{ fontSize: 10 }}>{label}</span>
                <span className="text-text-primary mono text-xs">{val}</span>
              </div>
            ))}
            {exposure > 5000000 && (
              <div className="mt-2 text-warning mono text-xs flex items-center gap-1">
                ⚠ High exposure warning
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button onClick={() => handleOrder('BUY')}
              className="flex-1 py-3 rounded font-bold mono text-sm text-bg transition-all hover:opacity-90 active:scale-95"
              style={{ background: '#00C076', boxShadow: '0 0 20px rgba(0,192,118,0.3)' }}>
              BUY [B]
            </button>
            <button onClick={() => handleOrder('SELL')}
              className="flex-1 py-3 rounded font-bold mono text-sm text-bg transition-all hover:opacity-90 active:scale-95"
              style={{ background: '#FF4D4F', boxShadow: '0 0 20px rgba(255,77,79,0.3)' }}>
              SELL [S]
            </button>
          </div>
        </div>

        {/* Current price */}
        {stock && (
          <div className="panel p-3 flex items-center justify-between">
            <span className="text-text-secondary mono text-xs">MARKET PRICE</span>
            <span className={`mono font-bold text-lg ${stock.changePct >= 0 ? 'text-accent-green' : 'text-accent-red'}`}>
              {stock.price.toFixed(2)}
            </span>
          </div>
        )}
      </div>

      {/* Order History */}
      <div className="flex-1 panel overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-border">
          <span className="text-xs font-semibold text-text-secondary tracking-widest">ORDER HISTORY</span>
        </div>
        <div className="flex-1 overflow-y-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {['ORDER ID', 'SYMBOL', 'TYPE', 'QTY', 'PRICE', 'STATUS', 'TIME'].map(h => (
                  <th key={h} className="px-4 py-2 text-left text-text-secondary mono" style={{ fontSize: 10 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map(order => (
                <tr key={order.id} className="border-b border-border/50 hover:bg-panel-hover transition-colors">
                  <td className="px-4 py-2 mono text-xs text-text-secondary">{order.id}</td>
                  <td className="px-4 py-2 mono text-xs font-bold text-text-primary">{order.symbol}</td>
                  <td className="px-4 py-2">
                    <span className={`mono text-xs font-bold ${order.type === 'BUY' ? 'text-accent-green' : 'text-accent-red'}`}>{order.type}</span>
                  </td>
                  <td className="px-4 py-2 mono text-xs text-text-primary">{order.qty.toLocaleString()}</td>
                  <td className="px-4 py-2 mono text-xs text-text-primary">{order.price.toFixed(2)}</td>
                  <td className="px-4 py-2">
                    <span className={`px-2 py-0.5 rounded mono text-xs font-medium ${statusColor[order.status]} ${statusBg[order.status]}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 mono text-xs text-text-secondary">{order.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirm Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in">
          <div className="panel p-6 rounded-lg w-80" style={{ border: `1px solid ${showConfirm === 'BUY' ? '#00C076' : '#FF4D4F'}` }}>
            <div className="text-center mb-4">
              <div className={`text-2xl font-bold mono mb-1 ${showConfirm === 'BUY' ? 'text-accent-green' : 'text-accent-red'}`}>
                CONFIRM {showConfirm}
              </div>
              <div className="text-text-secondary text-sm">{qty.toLocaleString()} × {symbol} @ {price.toFixed(2)}</div>
              <div className="text-text-primary font-semibold mono mt-2">Total: ₨ {(qty * price).toLocaleString()}</div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirm(null)}
                className="flex-1 py-2 rounded border border-border text-text-secondary hover:text-text-primary text-sm mono transition-colors">
                CANCEL
              </button>
              <button onClick={() => setShowConfirm(null)}
                className="flex-1 py-2 rounded text-bg font-bold text-sm mono transition-all hover:opacity-90"
                style={{ background: showConfirm === 'BUY' ? '#00C076' : '#FF4D4F' }}>
                CONFIRM
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
