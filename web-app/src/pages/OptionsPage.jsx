import { useState } from 'react'

const optionsChain = [
  { strike: 115, callPrice: 7.5, putPrice: 0.8, iv: 15, oi: 1500, delta: 0.82, gamma: 0.04, theta: -0.12, vega: 0.28 },
  { strike: 118, callPrice: 5.8, putPrice: 1.5, iv: 16, oi: 2200, delta: 0.72, gamma: 0.06, theta: -0.14, vega: 0.31 },
  { strike: 120, callPrice: 4.5, putPrice: 2.5, iv: 17, oi: 3100, delta: 0.62, gamma: 0.08, theta: -0.15, vega: 0.34 },
  { strike: 122, callPrice: 3.2, putPrice: 3.8, iv: 18, oi: 2800, delta: 0.48, gamma: 0.09, theta: -0.14, vega: 0.35 },
  { strike: 125, callPrice: 2.0, putPrice: 5.2, iv: 19, oi: 1900, delta: 0.35, gamma: 0.07, theta: -0.12, vega: 0.30 },
  { strike: 128, callPrice: 1.1, putPrice: 7.0, iv: 20, oi: 1200, delta: 0.22, gamma: 0.05, theta: -0.10, vega: 0.25 },
  { strike: 130, callPrice: 0.6, putPrice: 9.0, iv: 22, oi: 800, delta: 0.14, gamma: 0.03, theta: -0.08, vega: 0.18 },
]

export default function OptionsPage() {
  const [selected, setSelected] = useState(optionsChain[2])

  return (
    <div className="flex h-full gap-1 p-1 overflow-hidden flex-col">
      {/* Options Chain */}
      <div className="flex gap-1 flex-1 overflow-hidden">
        <div className="flex-1 panel flex flex-col overflow-hidden">
          <div className="px-4 py-2 border-b border-border flex items-center justify-between">
            <span className="text-xs font-semibold text-text-secondary tracking-widest">OPTIONS CHAIN — OGDC</span>
            <span className="text-xs text-text-secondary mono">Expiry: 25 May 2026</span>
          </div>

          <div className="flex-1 overflow-y-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-bg">
                  <th colSpan="4" className="py-2 text-center text-accent-green mono" style={{ fontSize: 9 }}>CALLS</th>
                  <th className="py-2 text-center text-text-secondary mono border-x border-border" style={{ fontSize: 9 }}>STRIKE</th>
                  <th colSpan="4" className="py-2 text-center text-accent-red mono" style={{ fontSize: 9 }}>PUTS</th>
                </tr>
                <tr className="border-b border-border">
                  {['PRICE', 'IV', 'OI', 'DELTA', 'STRIKE', 'DELTA', 'OI', 'IV', 'PRICE'].map((h, i) => (
                    <th key={i} className={`px-3 py-1 text-center text-text-secondary mono ${i === 4 ? 'border-x border-border bg-border/20' : ''}`} style={{ fontSize: 9 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {optionsChain.map((opt) => (
                  <tr key={opt.strike} onClick={() => setSelected(opt)}
                    className={`border-b border-border/50 cursor-pointer transition-colors ${selected.strike === opt.strike ? 'bg-accent-green/5' : 'hover:bg-panel-hover'}`}>
                    <td className="px-3 py-2 mono text-xs text-accent-green text-center">{opt.callPrice.toFixed(1)}</td>
                    <td className="px-3 py-2 mono text-xs text-text-secondary text-center">{opt.iv}%</td>
                    <td className="px-3 py-2 mono text-xs text-text-secondary text-center">{opt.oi}</td>
                    <td className="px-3 py-2 mono text-xs text-accent-green text-center">{opt.delta.toFixed(2)}</td>
                    <td className="px-3 py-2 mono text-xs font-bold text-text-primary text-center border-x border-border bg-border/20">{opt.strike}</td>
                    <td className="px-3 py-2 mono text-xs text-accent-red text-center">{(1 - opt.delta).toFixed(2)}</td>
                    <td className="px-3 py-2 mono text-xs text-text-secondary text-center">{opt.oi}</td>
                    <td className="px-3 py-2 mono text-xs text-text-secondary text-center">{opt.iv + 2}%</td>
                    <td className="px-3 py-2 mono text-xs text-accent-red text-center">{opt.putPrice.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Greeks */}
        <div className="panel flex flex-col" style={{ width: 260 }}>
          <div className="px-3 py-2 border-b border-border">
            <span className="text-xs font-semibold text-text-secondary tracking-widest">GREEKS</span>
            <span className="ml-2 mono text-xs text-accent-green">STRIKE {selected.strike}</span>
          </div>
          <div className="p-4 space-y-4">
            {[
              { label: 'Δ Delta', val: selected.delta.toFixed(3), desc: 'Price sensitivity', color: '#4DA6FF' },
              { label: 'Γ Gamma', val: selected.gamma.toFixed(3), desc: 'Delta change rate', color: '#00C076' },
              { label: 'Θ Theta', val: selected.theta.toFixed(3), desc: 'Time decay (daily)', color: '#FF4D4F' },
              { label: 'ν Vega', val: selected.vega.toFixed(3), desc: 'IV sensitivity', color: '#F5A524' },
            ].map(({ label, val, desc, color }) => (
              <div key={label} className="bg-bg p-3 rounded border border-border">
                <div className="flex justify-between mb-1">
                  <span className="mono text-sm font-bold" style={{ color }}>{label}</span>
                  <span className="mono text-sm font-bold text-text-primary">{val}</span>
                </div>
                <div className="text-text-secondary mono" style={{ fontSize: 10 }}>{desc}</div>
                <div className="mt-2 h-1 bg-border rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${Math.abs(parseFloat(val)) * 100}%`, background: color }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
