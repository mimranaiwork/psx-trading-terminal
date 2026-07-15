import Watchlist from '../components/Watchlist'
import ChartPanel from '../components/ChartPanel'
import AIPanel from '../components/AIPanel'
import PortfolioBar from '../components/PortfolioBar'

export default function MainDashboard() {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex flex-1 overflow-hidden gap-1 p-1">
        {/* Left: Watchlist */}
        <div style={{ width: 180, minWidth: 180 }} className="overflow-hidden">
          <Watchlist />
        </div>

        {/* Center: Chart */}
        <div className="flex-1 overflow-hidden">
          <ChartPanel />
        </div>

        {/* Right: AI */}
        <div style={{ width: 200, minWidth: 200 }} className="overflow-hidden">
          <AIPanel />
        </div>
      </div>

      {/* Bottom bar */}
      <PortfolioBar />
    </div>
  )
}
