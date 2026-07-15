import { configureStore, createSlice } from '@reduxjs/toolkit';

const COLORS = {
  green: '#00C076',
  red: '#FF4D4F',
};

const initialStocks = [
  { symbol: 'OGDC', name: 'Oil & Gas Dev', price: 120.50, change: 2.30, changePct: 1.95, volume: 2450000, sector: 'Oil' },
  { symbol: 'PPL', name: 'Pakistan Petroleum', price: 98.75, change: -1.25, changePct: -1.25, volume: 1820000, sector: 'Oil' },
  { symbol: 'HBL', name: 'Habib Bank', price: 145.30, change: 3.10, changePct: 2.18, volume: 3100000, sector: 'Banks' },
  { symbol: 'UBL', name: 'United Bank', price: 187.60, change: -0.90, changePct: -0.48, volume: 980000, sector: 'Banks' },
  { symbol: 'MCB', name: 'MCB Bank', price: 210.40, change: 4.50, changePct: 2.19, volume: 1560000, sector: 'Banks' },
  { symbol: 'LUCK', name: 'Lucky Cement', price: 542.80, change: -8.20, changePct: -1.49, volume: 450000, sector: 'Cement' },
  { symbol: 'ENGRO', name: 'Engro Corp', price: 315.25, change: 6.75, changePct: 2.19, volume: 875000, sector: 'Fertilizer' },
  { symbol: 'PSO', name: 'Pak State Oil', price: 245.60, change: 1.40, changePct: 0.57, volume: 2100000, sector: 'Oil' },
];

const generatePrice = (base) => +(base + (Math.random() - 0.5) * base * 0.02).toFixed(2);

const marketSlice = createSlice({
  name: 'market',
  initialState: {
    stocks: initialStocks,
    selectedSymbol: 'OGDC',
    kse100: { value: 67842.30, change: 423.10, changePct: 0.63 },
    marketStatus: 'OPEN',
  },
  reducers: {
    setSelectedSymbol: (state, action) => { state.selectedSymbol = action.payload; },
    updatePrices: (state) => {
      state.stocks = state.stocks.map(s => {
        const newPrice = generatePrice(s.price);
        const base = s.price - s.change;
        const change = +(newPrice - base).toFixed(2);
        return { ...s, price: newPrice, change, changePct: +((change / base) * 100).toFixed(2) };
      });
    },
  },
});

const portfolioSlice = createSlice({
  name: 'portfolio',
  initialState: {
    equity: 10500000,
    dailyPnL: 125430,
    unrealizedPnL: 287650,
    exposure: 68.5,
    sharpeRatio: 1.87,
    maxDrawdown: -8.2,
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
    ],
  },
  reducers: {},
});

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
      { icon: '💹', text: 'Positive sector momentum (Oil)' },
    ],
  },
  reducers: {},
});

export const { setSelectedSymbol, updatePrices } = marketSlice.actions;

export const store = configureStore({
  reducer: {
    market: marketSlice.reducer,
    portfolio: portfolioSlice.reducer,
    ai: aiSlice.reducer,
  },
});
