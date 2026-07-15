/**
 * PSX Mobile — API Service
 * HTTP client for .NET backend
 */

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = __DEV__
  ? 'http://10.0.2.2:5000'   // Android emulator → localhost
  : 'https://api.your-domain.com';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('psx_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
client.interceptors.response.use(
  (res) => res.data,
  async (err) => {
    if (err.response?.status === 401) {
      await AsyncStorage.removeItem('psx_token');
    }
    return Promise.reject(err.response?.data || err.message);
  }
);

export const api = {
  // Auth
  login: (username, password) => client.post('/api/auth/login', { username, password }),

  // Market
  getStocks:    ()               => client.get('/api/market/stocks'),
  getStock:     (symbol)         => client.get(`/api/market/stocks/${symbol}`),
  getCandles:   (symbol, iv)     => client.get(`/api/market/candles/${symbol}?interval=${iv}&count=100`),
  getOrderBook: (symbol)         => client.get(`/api/market/orderbook/${symbol}`),

  // Orders
  placeOrder:   (order)          => client.post('/api/orders', order),
  getOrders:    ()               => client.get('/api/orders'),
  cancelOrder:  (id)             => client.delete(`/api/orders/${id}`),

  // Portfolio
  getPortfolio: ()               => client.get('/api/portfolio'),
  getPositions: ()               => client.get('/api/portfolio/positions'),

  // AI
  getSignal:    (symbol)         => client.get(`/api/ai/signal/${symbol}`),
  getAllSignals: ()               => client.get('/api/ai/signals'),

  health:       ()               => client.get('/api/health'),
};

export default api;
