import { configureStore, createSlice } from '@reduxjs/toolkit'

// Mock data generators
const generatePrice = (base) => +(base + (Math.random() - 0.5) * base * 0.02).toFixed(2)

const initialStocks = [
  { symbol: 'OGDC', name: 'Oil & Gas Dev', price: 120.50, change: 2.30, changePct: 1.95, volume: 2450000, sector: 'Oil' },
  { symbol: 'PPL', name: 'Pakistan Petroleum', price: 98.75, change: -1.25, changePct: -1.25, volume: 1820000, sector: 'Oil' },
  { symbol: 'HBL', name: 'Habib Bank', price: 145.30, change: 3.10, changePct: 2.18, volume: 3100000, sector: 'Banks' },
  { symbol: 'UBL', name: 'United Bank', price: 187.60, change: -0.90, changePct: -0.48, volume: 980000, sector: 'Banks' },
  { symbol: 'MCB', name: 'MCB Bank', price: 210.40, change: 4.50, changePct: 2.19, volume: 1560000, sector: 'Banks' },
  { symbol: 'LUCK', name: 'Lucky Cement', price: 542.80, change: -8.20, changePct: -1.49, volume: 450000, sector: 'Cement' },
  { symbol: 'ENGRO', name: 'Engro Corp', price: 315.25, change: 6.75, changePct: 2.19, volume: 875000, sector: 'Fertilizer' },
  { symbol: 'PSO', name: 'Pak State Oil', price: 245.60, change: 1.40, changePct: 0.57, volume: 2100000, sector: 'Oil' },
  { symbol: 'HUBC', name: 'Hub Power', price: 88.30, change: -2.10, changePct: -2.32, volume: 3400000, sector: 'Power' },
  { symbol: 'NESTLE', name: 'Nestle Pakistan', price: 6250.00, change: 125.00, changePct: 2.04, volume: 45000, sector: 'FMCG' },
]

const generateCandles = (basePrice, count = 100) => {
  const candles = []
  let price = basePrice
  const now = Date.now()
  for (let i = count; i >= 0; i--) {
    const open = price
    const change = (Math.random() - 0.48) * price * 0.015
    const close = +(open + change).toFixed(2)
    const high = +(Math.max(open, close) + Math.random() * price * 0.008).toFixed(2)
    const low = +(Math.min(open, close) - Math.random() * price * 0.008).toFixed(2)
    const volume = Math.floor(Math.random() * 500000 + 100000)
    candles.push({ time: Math.floor((now - i * 300000) / 1000), open, high, low, close, volume })
    price = close
  }
  return candles
}

const marketSlice = createSlice({
  name: 'market',
  initialState: {
    stocks: initialStocks,
    selectedSymbol: 'OGDC',
    candles: generateCandles(120.50),
    kse100: { value: 67842.30, change: 423.10, changePct: 0.63 },
    marketStatus: 'OPEN',
    orderBook: {
      bids: [
        { price: 120.0, volume: 5000, total: 600000 },
        { price: 119.5, volume: 4000, total: 478000 },
        { price: 119.0, volume: 2000, total: 238000 },
        { price: 118.5, volume: 8000, total: 948000 },
        { price: 118.0, volume: 3500, total: 413000 },
      ],
      asks: [
        { price: 120.5, volume: 3000, total: 361500 },
        { price: 121.0, volume: 5000, total: 605000 },
        { price: 121.5, volume: 7000, total: 850500 },
        { price: 122.0, volume: 2000, total: 244000 },
        { price: 122.5, volume: 4500, total: 551250 },
      ],
    },
  },
  reducers: {
    setSelectedSymbol: (state, action) => {
      state.selectedSymbol = action.payload
      const stock = state.stocks.find(s => s.symbol === action.payload)
      if (stock) state.candles = generateCandles(stock.price)
    },
    updatePrices: (state) => {
      state.stocks = state.stocks.map(s => {
        const newPrice = generatePrice(s.price)
        const change = +(newPrice - (s.price - s.change)).toFixed(2)
        const changePct = +((change / (s.price - s.change)) * 100).toFixed(2)
        return { ...s, price: newPrice, change, changePct }
      })
    },
  },
})

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState: {
    equity: 10500000,
    dailyPnL: 125430,
    unrealizedPnL: 287650,
    exposure: 68.5,
    var1Day: 145000,
    maxDrawdown: -8.2,
    sharpeRatio: 1.87,
    beta: 0.94,
    positions: [
      { symbol: 'OGDC', qty: 10000, avgPrice: 118.20, currentPrice: 120.50, pnl: 23000, pnlPct: 1.95 },
      { symbol: 'HBL', qty: 5000, avgPrice: 142.10, currentPrice: 145.30, pnl: 16000, pnlPct: 2.25 },
      { symbol: 'ENGRO', qty: 2000, avgPrice: 308.50, currentPrice: 315.25, pnl: 13500, pnlPct: 2.19 },
      { symbol: 'LUCK', qty: 1000, avgPrice: 550.00, currentPrice: 542.80, pnl: -7200, pnlPct: -1.31 },
    ],
    orders: [
      { id: 'ORD001', symbol: 'OGDC', type: 'BUY', qty: 5000, price: 120.50, status: 'FILLED', time: '09:32:14' },
      { id: 'ORD002', symbol: 'PPL', type: 'SELL', qty: 2000, price: 98.75, status: 'PENDING', time: '10:15:22' },
      { id: 'ORD003', symbol: 'HBL', type: 'BUY', qty: 3000, price: 145.00, status: 'PARTIAL', time: '10:45:08' },
      { id: 'ORD004', symbol: 'MCB', type: 'BUY', qty: 1000, price: 210.00, status: 'REJECTED', time: '11:02:55' },
    ],
  },
  reducers: {},
})

const aiSlice = createSlice({
  name: 'ai',
  initialState: {
    signal: 'BUY',
    confidence: 78,
    mlScore: 35,
    rlScore: 45,
    momentumScore: 20,
    reasons: [
      { icon: '📉', text: 'RSI at 28.4 — oversold territory' },
      { icon: '📈', text: 'MA5 crossed above MA20 (bullish)' },
      { icon: '🔊', text: 'Volume surge: 2.3x average' },
      { icon: '🌊', text: 'Low volatility regime detected' },
      { icon: '💹', text: 'Positive sector momentum (Oil)' },
    ],
    loading: false,
  },
  reducers: {
    setSignal: (state, action) => { state.signal = action.payload },
    setLoading: (state, action) => { state.loading = action.payload },
  },
})

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    symbol: 'OGDC',
    qty: 1000,
    price: 120.50,
    orderType: 'LIMIT',
    slippage: 0.5,
    side: null,
  },
  reducers: {
    updateOrder: (state, action) => ({ ...state, ...action.payload }),
  },
})

export const { setSelectedSymbol, updatePrices } = marketSlice.actions
export const { setSignal, setLoading } = aiSlice.actions
export const { updateOrder } = orderSlice.actions

export const store = configureStore({
  reducer: {
    market: marketSlice.reducer,
    portfolio: portfolioSlice.reducer,
    ai: aiSlice.reducer,
    order: orderSlice.reducer,
  },
})
