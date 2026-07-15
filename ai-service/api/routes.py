"""
API routes for PSX AI Signal Service.
"""

from fastapi import APIRouter, HTTPException, Request, Query
from pydantic import BaseModel
from typing import Optional
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

PSX_SYMBOLS = ["OGDC", "PPL", "HBL", "UBL", "MCB", "LUCK", "ENGRO", "PSO", "HUBC", "NESTLE"]


class SignalResponse(BaseModel):
    symbol: str
    signal: str
    confidence: float
    ml_score: float
    rl_score: float
    momentum_score: float
    ml_signal: str
    rl_signal: str
    momentum_signal: str
    reasons: list[str]
    indicators: dict
    generated_at: str
    error: Optional[str] = None


class BatchSignalRequest(BaseModel):
    symbols: list[str]


@router.get("/signal/{symbol}", response_model=SignalResponse, tags=["Signals"])
async def get_signal(symbol: str, request: Request):
    """
    Get AI trading signal for a specific PSX symbol.
    Returns BUY/SELL/HOLD with confidence and explanation.
    """
    symbol = symbol.upper()
    engine = getattr(request.app.state, "signal_engine", None)
    if not engine:
        raise HTTPException(status_code=503, detail="Signal engine not initialized")

    result = await engine.get_signal(symbol)
    return result


@router.get("/signals", tags=["Signals"])
async def get_all_signals(request: Request, symbols: Optional[str] = Query(None, description="Comma-separated symbols")):
    """
    Get signals for multiple symbols (default: all PSX watchlist).
    """
    engine = getattr(request.app.state, "signal_engine", None)
    if not engine:
        raise HTTPException(status_code=503, detail="Signal engine not initialized")

    symbol_list = [s.strip().upper() for s in symbols.split(",")] if symbols else PSX_SYMBOLS
    results = await engine.get_all_signals(symbol_list)
    return {"signals": results, "count": len(results)}


@router.post("/signals/batch", tags=["Signals"])
async def get_batch_signals(request: Request, body: BatchSignalRequest):
    """Get signals for a custom list of symbols."""
    engine = getattr(request.app.state, "signal_engine", None)
    if not engine:
        raise HTTPException(status_code=503, detail="Signal engine not initialized")

    symbols = [s.upper() for s in body.symbols]
    results = await engine.get_all_signals(symbols)
    return {"signals": results, "count": len(results)}


@router.get("/indicators/{symbol}", tags=["Indicators"])
async def get_indicators(symbol: str, request: Request):
    """
    Get raw technical indicator values for a symbol.
    """
    from models.feature_engineering import FeatureEngineer
    engine = getattr(request.app.state, "signal_engine", None)
    if not engine:
        raise HTTPException(status_code=503, detail="Signal engine not initialized")

    raw_df = engine._generate_mock_ohlcv(symbol.upper())
    features = engine.feature_engineer.compute_features(raw_df)
    indicators = engine.feature_engineer.get_latest_indicators(features)
    return {"symbol": symbol.upper(), "indicators": indicators}


@router.get("/backtest/{symbol}", tags=["Analysis"])
async def run_backtest(
    symbol: str,
    request: Request,
    periods: int = Query(200, ge=50, le=1000),
):
    """
    Run a quick backtest simulation for the given symbol.
    Returns performance metrics.
    """
    engine = getattr(request.app.state, "signal_engine", None)
    if not engine:
        raise HTTPException(status_code=503, detail="Signal engine not initialized")

    import numpy as np

    raw_df = engine._generate_mock_ohlcv(symbol.upper(), periods=periods)
    features = engine.feature_engineer.compute_features(raw_df)

    # Simulate strategy
    capital = 1_000_000.0
    position = 0
    portfolio_values = [capital]
    trades = 0

    for i in range(len(features)):
        chunk = features.iloc[:i+1]
        if len(chunk) < 20:
            continue

        ml_signal, _ = engine.ml_model.predict(chunk)
        price = float(chunk.iloc[-1]['close'])

        if ml_signal == "BUY" and position == 0:
            qty = int(capital * 0.95 / price)
            position = qty
            capital -= qty * price
            trades += 1
        elif ml_signal == "SELL" and position > 0:
            capital += position * price
            position = 0
            trades += 1

        portfolio_values.append(capital + position * price)

    final_value = portfolio_values[-1]
    total_return = (final_value - 1_000_000) / 1_000_000
    returns_arr = np.diff(portfolio_values) / np.array(portfolio_values[:-1])
    sharpe = float(np.mean(returns_arr) / (np.std(returns_arr) + 1e-8) * np.sqrt(252))
    max_dd = float(np.min(np.array(portfolio_values) / np.maximum.accumulate(portfolio_values) - 1))

    return {
        "symbol": symbol.upper(),
        "periods": periods,
        "initial_capital": 1_000_000,
        "final_value": round(final_value, 2),
        "total_return_pct": round(total_return * 100, 2),
        "sharpe_ratio": round(sharpe, 2),
        "max_drawdown_pct": round(max_dd * 100, 2),
        "total_trades": trades,
    }


@router.get("/models/status", tags=["System"])
async def model_status(request: Request):
    """Get status of all AI models."""
    engine = getattr(request.app.state, "signal_engine", None)
    if not engine:
        return {"status": "not_initialized"}

    return {
        "ml_model": {
            "type": "XGBoost + LSTM Ensemble",
            "trained": engine.ml_model.is_trained,
            "weight": 0.35,
        },
        "rl_agent": {
            "type": "PPO (Proximal Policy Optimization)",
            "trained": engine.rl_agent.is_trained,
            "weight": 0.45,
        },
        "momentum": {
            "type": "Trend Following",
            "trained": True,
            "weight": 0.20,
        },
        "cache_ttl_seconds": engine._cache_ttl,
        "cached_symbols": list(engine._cache.keys()),
    }
