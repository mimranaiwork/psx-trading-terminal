# 🏦 PSX Hedge Fund Trading Terminal

> Professional-grade institutional trading system for Pakistan Stock Exchange (PSX), inspired by Bloomberg Terminal. Features real-time data, AI-powered signals, RL execution engine, Options desk, and mobile apps.

## Stack

| Layer | Technology |
|-------|-----------|
| Web Frontend | React 18 + Vite + TailwindCSS + Redux Toolkit |
| Mobile | React Native (Expo SDK 52) — iOS & Android |
| Backend API | .NET 8 Core + SignalR + Entity Framework Core |
| AI/ML Engine | Python FastAPI + XGBoost + LSTM + PPO (RL) |
| Database | SQL Server 2022 |
| Real-time | SignalR WebSockets |

## Quick Start

See **[INSTALL_AND_RUN_GUIDE.md](./INSTALL_AND_RUN_GUIDE.md)** for full instructions.

```bash
# 1. Web App
cd web-app && npm install && npm run dev

# 2. Mobile
cd mobile-app && npm install && npx expo start

# 3. Backend
cd backend && dotnet run --project PSX.API

# 4. AI Service
cd ai-service && pip install -r requirements.txt && uvicorn main:app --reload
```

## Features

- 📊 Real-time candlestick charts with MA/RSI/MACD/BB overlays
- 🤖 AI signals: ML (XGBoost+LSTM) + RL (PPO) ensemble
- 📚 Level 2 Order Book with market depth visualization
- 💼 Portfolio & Risk Dashboard (VaR, Sharpe, Drawdown, Beta)
- ⚡ Options Chain with Greeks (Delta, Gamma, Theta, Vega)
- 🌍 Market Overview with sector heatmaps
- 📱 Full-featured iOS & Android mobile apps
- ⌨️ Keyboard shortcuts (B=Buy, S=Sell, O=OrderBook, A=AI)
- 🔐 JWT Authentication

## License

Proprietary — PSX Hedge Fund Terminal © 2024
