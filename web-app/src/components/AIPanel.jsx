import { useSelector } from 'react-redux'

function ConfidenceGauge({ value }) {
  const radius = 40
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (value / 100) * circumference
  const color = value >= 70 ? '#00C076' : value >= 50 ? '#F5A524' : '#FF4D4F'

  return (
    <svg width="100" height="60" viewBox="0 0 100 60">
      <path d={`M10,50 A40,40 0 0,1 90,50`} fill="none" stroke="#1E2D45" strokeWidth="8" />
      <path d={`M10,50 A40,40 0 0,1 90,50`} fill="none" stroke={color} strokeWidth="8"
        strokeDasharray={`${(value / 100) * 125.6} 125.6`}
        strokeLinecap="round" style={{ transition: 'stroke-dasharray 0.5s ease' }} />
      <text x="50" y="48" textAnchor="middle" fill={color} fontSize="16" fontFamily="JetBrains Mono" fontWeight="bold">
        {value}%
      </text>
    </svg>
  )
}

export default function AIPanel() {
  const ai = useSelector(s => s.ai)

  const signalColor = ai.signal === 'BUY' ? '#00C076' : ai.signal === 'SELL' ? '#FF4D4F' : '#F5A524'
  const signalBg = ai.signal === 'BUY' ? 'rgba(0,192,118,0.1)' : ai.signal === 'SELL' ? 'rgba(255,77,79,0.1)' : 'rgba(245,165,36,0.1)'

  return (
    <div className="panel flex flex-col h-full overflow-hidden">
      <div className="px-3 py-2 border-b border-border">
        <span className="text-xs font-semibold text-text-secondary tracking-widest">AI INTELLIGENCE</span>
      </div>

      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
        {/* Signal */}
        <div className="rounded p-3 text-center" style={{ background: signalBg, border: `1px solid ${signalColor}30` }}>
          <div className="text-xs text-text-secondary mb-1">SIGNAL</div>
          <div className="text-2xl font-bold mono" style={{ color: signalColor }}>{ai.signal}</div>
        </div>

        {/* Confidence */}
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs text-text-secondary">CONFIDENCE</span>
          <ConfidenceGauge value={ai.confidence} />
        </div>

        {/* Score breakdown */}
        <div className="space-y-2">
          <div className="text-xs text-text-secondary mb-1">MODEL BREAKDOWN</div>
          {[
            { label: 'ML Model', val: ai.mlScore, color: '#00C076' },
            { label: 'RL Agent', val: ai.rlScore, color: '#4DA6FF' },
            { label: 'Momentum', val: ai.momentumScore, color: '#F5A524' },
          ].map(({ label, val, color }) => (
            <div key={label}>
              <div className="flex justify-between mb-0.5">
                <span className="text-text-secondary mono" style={{ fontSize: 10 }}>{label}</span>
                <span className="mono text-xs" style={{ color }}>{val}%</span>
              </div>
              <div className="h-1 bg-border rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${val}%`, background: color, transition: 'width 0.5s' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Reasons */}
        <div>
          <div className="text-xs text-text-secondary mb-2">WHY {ai.signal}?</div>
          <div className="space-y-1.5">
            {ai.reasons.map((r, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-text-primary animate-fade-in"
                style={{ animationDelay: `${i * 0.1}s` }}>
                <span>{r.icon}</span>
                <span style={{ fontSize: 11 }}>{r.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 mt-auto pt-2">
          <button className="flex-1 py-2 rounded text-xs font-bold mono text-bg transition-all hover:opacity-90 active:scale-95"
            style={{ background: '#00C076' }}>BUY</button>
          <button className="flex-1 py-2 rounded text-xs font-bold mono text-bg transition-all hover:opacity-90 active:scale-95"
            style={{ background: '#FF4D4F' }}>SELL</button>
        </div>
      </div>
    </div>
  )
}
