/**
 * PSX Trading Terminal — API Service Layer
 * Handles all HTTP requests to the .NET backend
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

class ApiService {
  constructor() {
    this.token = localStorage.getItem('psx_token') || null;
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('psx_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('psx_token');
  }

  async request(method, path, body = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (this.token) headers['Authorization'] = `Bearer ${this.token}`;

    const res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }));
      throw new Error(err.message || `Request failed: ${res.status}`);
    }

    return res.json();
  }

  // Auth
  async login(username, password) {
    const data = await this.request('POST', '/api/auth/login', { username, password });
    this.setToken(data.token);
    return data;
  }

  // Market
  getStocks()              { return this.request('GET', '/api/market/stocks'); }
  getStock(symbol)         { return this.request('GET', `/api/market/stocks/${symbol}`); }
  getCandles(symbol, interval = '5m', count = 100) {
    return this.request('GET', `/api/market/candles/${symbol}?interval=${interval}&count=${count}`);
  }
  getOrderBook(symbol)     { return this.request('GET', `/api/market/orderbook/${symbol}`); }

  // Orders
  placeOrder(order)        { return this.request('POST', '/api/orders', order); }
  getOrders()              { return this.request('GET', '/api/orders'); }
  cancelOrder(orderId)     { return this.request('DELETE', `/api/orders/${orderId}`); }

  // Portfolio
  getPortfolio()           { return this.request('GET', '/api/portfolio'); }
  getPositions()           { return this.request('GET', '/api/portfolio/positions'); }
  getVaR()                 { return this.request('GET', '/api/portfolio/var'); }

  // AI
  getSignal(symbol)        { return this.request('GET', `/api/ai/signal/${symbol}`); }
  getAllSignals()           { return this.request('GET', '/api/ai/signals'); }

  // Health
  health()                 { return this.request('GET', '/api/health'); }
}

export const api = new ApiService();
export default api;
