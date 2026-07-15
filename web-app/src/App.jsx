import { useState, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { updatePrices } from './store/store'
import TopBar from './components/TopBar'
import Sidebar from './components/Sidebar'
import MainDashboard from './pages/MainDashboard'
import OrderExecutionPage from './pages/OrderExecutionPage'
import OrderBookPage from './pages/OrderBookPage'
import AIPage from './pages/AIPage'
import PortfolioPage from './pages/PortfolioPage'
import OptionsPage from './pages/OptionsPage'
import MarketOverviewPage from './pages/MarketOverviewPage'

const PAGES = {
  dashboard: MainDashboard,
  order: OrderExecutionPage,
  orderbook: OrderBookPage,
  ai: AIPage,
  portfolio: PortfolioPage,
  options: OptionsPage,
  market: MarketOverviewPage,
}

export default function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const dispatch = useDispatch()
  const PageComponent = PAGES[activePage] || MainDashboard

  useEffect(() => {
    const interval = setInterval(() => dispatch(updatePrices()), 1500)
    return () => clearInterval(interval)
  }, [dispatch])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.target.tagName === 'INPUT') return
      const map = { b: 'order', s: 'order', c: 'dashboard', o: 'orderbook', a: 'ai', p: 'portfolio' }
      if (map[e.key]) setActivePage(map[e.key])
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-bg">
      <TopBar activePage={activePage} setActivePage={setActivePage} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activePage={activePage} setActivePage={setActivePage} />
        <main className="flex-1 overflow-hidden">
          <PageComponent />
        </main>
      </div>
    </div>
  )
}
