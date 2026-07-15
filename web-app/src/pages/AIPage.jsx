import { useSelector } from 'react-redux'
import { useState } from 'react'

export default function AIPage() {
  const ai = useSelector(s => s.ai)
  const [loading, setLoading] = useState(false)
  const [activeModel, setActiveModel] = useState('ensemble')

  const models = [
    { id: 'ensemble', label: 'Ensemble', signal: ai.signal, confidence: ai.confidence },
    { id: 'ml', label: 'ML Model', signal: 'BUY', confidence: ai.mlScore + 40 },
    { id: 'rl', label: 'RL Agent', signal: 'BUY', confidence: ai.rlScore + 35 },
    { id: 'momentum', label: 'Momentum', signal: 'HOLD', confidence: ai.momentumScore + 50 },
  ]

  const signalColor = (s) => s === 'BUY' ? '#00C076' : s === 'SELL' ? '#FF4D4F' : '#F5A524'

  return (
    <div className="flex h-full gap-1 p-1 overflow-hidden">
      {/* Left: Model outputs */}
      <div className="flex flex-col gap-1" style={{ width: 280 }}>
        {models.map(model => (
          <button key={model.id} onClick={() => setActiveModel(model.id)}
            className={`panel p-3 text-left transition-all ${activeModel === model.id ? 'border-accent-green/40' : ''}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-text-secondary mono text-xs">{model.label.toUpperCase()}</span>
              <span className="mono font-bold text-sm" style={{ color: signalColor(model.signal) }}>{model.signal}</span>
            </div>
            <div className="h-1.5 bg-border rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${model.confidence}%`, background: signalColor(model.signal) }} />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-text-secondary mono" style={{ fontSize: 9 }}>CONFIDENCE</span>
              <span className="mono text-xs" style={{ color: signalColor(model.signal) }}>{model.confidence}%</span>
            </div>
          </button>
        ))}
      </div>

      {/* Center: Explanation */}
      <div className="flex-1 panel flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <span className="text-xs font-semibold text-text-secondary tracking-widest">SIGNAL EXPLANATION ENGINE</span>
          <span className="mono text-xs text-accent-green">LIVE</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="flex items-center gap-3 mb-4">
            <div className="text-4xl font-bold mono" style={{ color: signalColor(ai.signal) }}>{ai.signal}</div>
            <div>
              <div className="text-text-secondary text-xs">Ensemble Signal</div>
              <div className="text-text-primary text-sm">Based on {models.length} models</div>
            </div>
          </div>

          <div className="text-xs text-text-secondary mono mb-2">CONTRIBUTING FACTORS</div>
          <div className="space-y-2">
            {ai.reasons.map((r, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-bg rounded border border-border animate-fade-in"
                style={{ animationDelay: `${i * 0.1}s` }}>
                <span className="text-lg">{r.icon}</span>
                <div>
                  <div className="text-text-primary text-sm">{r.text}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Technical indicators table */}
          <div className="mt-4">
            <div className="text-xs text-text-secondary mono mb-2">TECHNICAL INDICATORS</div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  {['INDICATOR', 'VALUE', 'SIGNAL'].map(h => (
                    <th key={h} className="py-1 text-left text-text-secondary mono" style={{ fontSize: 9 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { ind: 'RSI (14)', val: '28.4', sig: 'OVERSOLD', color: '#00C076' },
                  { ind: 'MA5', val: '121.2', sig: 'BULLISH X', color: '#00C076' },
                  { ind: 'MA20', val: '118.9', sig: 'ABOVE', color: '#00C076' },
                  { ind: 'MACD', val: '+2.3', sig: 'BUY', color: '#00C076' },
                  { ind: 'BB Width', val: '4.2%', sig: 'NORMAL', color: '#F5A524' },
                  { ind: 'Vol Ratio', val: '2.3x', sig: 'HIGH VOL', color: '#F5A524' },
                ].map(({ ind, val, sig, color }) => (
                  <tr key={ind} className="border-b border-border/50 hover:bg-panel-hover transition-colors">
                    <td className="py-1.5 mono text-xs text-text-secondary">{ind}</td>
                    <td className="py-1.5 mono text-xs text-text-primary">{val}</td>
                    <td className="py-1.5">
                      <span className="mono text-xs font-medium" style={{ color }}>{sig}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right: Confidence breakdown */}
      <div className="panel flex flex-col" style={{ width: 240 }}>
        <div className="px-3 py-3 border-b border-border">
          <span className="text-xs font-semibold text-text-secondary tracking-widest">MODEL WEIGHTS</span>
        </div>
        <div className="p-4 space-y-4">
          {[
            { label: 'ML Model', pct: ai.mlScore, color: '#00C076', desc: 'LSTM + XGBoost' },
            { label: 'RL Agent', pct: ai.rlScore, color: '#4DA6FF', desc: 'PPO Algorithm' },
            { label: 'Momentum', pct: ai.momentumScore, color: '#F5A524', desc: 'Trend Following' },
          ].map(({ label, pct, color, desc }) => (
            <div key={label}>
              <div className="flex justify-between mb-0.5">
                <span className="text-text-primary mono text-xs">{label}</span>
                <span className="mono text-xs font-bold" style={{ color }}>{pct}%</span>
              </div>
              <span className="text-text-secondary mono" style={{ fontSize: 9 }}>{desc}</span>
              <div className="mt-1 h-2 bg-border rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
              </div>
            </div>
          ))}

          {/* Pie chart placeholder */}
          <div className="flex justify-center mt-4">
            <svg width="120" height="120" viewBox="0 0 120 120">
              {(() => {
                const data = [
                  { pct: ai.mlScore, color: '#00C076' },
                  { pct: ai.rlScore, color: '#4DA6FF' },
                  { pct: ai.momentumScore, color: '#F5A524' },
                ]
                let angle = -90
                return data.map(({ pct, color }, i) => {
                  const startAngle = angle
                  const sliceAngle = (pct / 100) * 360
                  angle += sliceAngle
                  const r = 50
                  const cx = 60, cy = 60
                  const x1 = cx + r * Math.cos((startAngle * Math.PI) / 180)
                  const y1 = cy + r * Math.sin((startAngle * Math.PI) / 180)
                  const x2 = cx + r * Math.cos(((startAngle + sliceAngle) * Math.PI) / 180)
                  const y2 = cy + r * Math.sin(((startAngle + sliceAngle) * Math.PI) / 180)
                  const large = sliceAngle > 180 ? 1 : 0
                  return (
                    <path key={i} d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`}
                      fill={color} opacity={0.8} />
                  )
                })
              })()}
              <circle cx="60" cy="60" r="30" fill="var(--panel)" />
              <text x="60" y="64" textAnchor="middle" fill="white" fontSize="10" fontFamily="JetBrains Mono">
                {ai.confidence}%
              </text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
