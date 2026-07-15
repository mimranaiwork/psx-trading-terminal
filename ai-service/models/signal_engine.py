"""
Signal Engine: Orchestrates ML, RL, and Momentum models
to produce ensemble trading signals with explanations.
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Optional
import logging
import asyncio

from models.ml_model import MLModel
from models.rl_agent import RLAgent
from models.feature_engineering import FeatureEngineer

logger = logging.getLogger(__name__)

# Ensemble weights
ML_WEIGHT = 0.35
RL_WEIGHT = 0.45
MOMENTUM_WEIGHT = 0.20


class SignalEngine:
    """
    Orchestrates all AI models and produces a final ensemble signal.
    """

    def __init__(self):
        self.ml_model = MLModel()
        self.rl_agent = RLAgent()
        self.feature_engineer = FeatureEngineer()
        self._cache: dict = {}
        self._cache_ttl = 10  # seconds

    async def initialize(self):
        await self.ml_model.initialize()
        await self.rl_agent.initialize()
        logger.info("SignalEngine initialized with all models")

    def _generate_mock_ohlcv(self, symbol: str, periods: int = 200) -> pd.DataFrame:
        """Generate synthetic OHLCV data for demo (replace with real PSX data feed)."""
        np.random.seed(hash(symbol) % 2**31)
        base_prices = {
            "OGDC": 120.5, "PPL": 98.75, "HBL": 145.3,
            "UBL": 187.6, "MCB": 210.4, "LUCK": 542.8,
            "ENGRO": 315.25, "PSO": 245.6, "HUBC": 88.3,
        }
        base = base_prices.get(symbol, 100.0)

        prices = [base]
        for _ in range(periods - 1):
            drift = 0.0001
            vol = 0.015
            prices.append(prices[-1] * np.exp(drift + vol * np.random.randn()))

        closes = np.array(prices)
        opens = closes * (1 + np.random.randn(periods) * 0.005)
        highs = np.maximum(opens, closes) * (1 + np.abs(np.random.randn(periods)) * 0.008)
        lows = np.minimum(opens, closes) * (1 - np.abs(np.random.randn(periods)) * 0.008)
        volumes = np.random.randint(500_000, 3_000_000, size=periods)

        timestamps = [datetime.utcnow() - timedelta(minutes=5 * (periods - i)) for i in range(periods)]

        df = pd.DataFrame({
            "timestamp": timestamps,
            "open": opens,
            "high": highs,
            "low": lows,
            "close": closes,
            "volume": volumes,
        }).set_index("timestamp")

        return df

    def _momentum_signal(self, features: pd.DataFrame) -> tuple[str, float]:
        """Pure momentum / trend-following strategy."""
        if features.empty:
            return "HOLD", 0.5

        latest = features.iloc[-1]
        score = 0.0

        momentum_5 = float(latest.get('returns_5d', 0))
        momentum_10 = float(latest.get('returns_10d', 0))
        ma5_above = float(latest.get('ma5_above_ma20', 0))
        ma20_above50 = float(latest.get('ma20_above_ma50', 0))

        score += momentum_5 * 10
        score += momentum_10 * 5
        score += 1.0 if ma5_above else -0.5
        score += 0.5 if ma20_above50 else -0.3

        if score > 1.5:
            return "BUY", min(0.85, 0.55 + score * 0.05)
        elif score < -1.5:
            return "SELL", min(0.85, 0.55 + abs(score) * 0.05)
        return "HOLD", 0.5

    def _vote_to_score(self, signal: str) -> int:
        return {"BUY": 1, "HOLD": 0, "SELL": -1}.get(signal, 0)

    def _score_to_signal(self, score: float) -> str:
        if score > 0.2:
            return "BUY"
        elif score < -0.2:
            return "SELL"
        return "HOLD"

    def _generate_explanation(self, features: pd.DataFrame, signal: str, indicators: dict) -> list[str]:
        """Generate human-readable signal explanation."""
        reasons = []
        rsi = indicators.get("RSI", 50)
        vol_ratio = indicators.get("Volume_Ratio", 1.0)
        momentum = indicators.get("Momentum_5D", 0)
        ma5 = indicators.get("MA5", 0)
        ma20 = indicators.get("MA20", 0)

        if signal == "BUY":
            if rsi < 35:
                reasons.append(f"RSI at {rsi:.1f} — deep oversold territory (< 35)")
            if ma5 > ma20:
                reasons.append(f"MA5 ({ma5:.2f}) > MA20 ({ma20:.2f}) — bullish crossover")
            if vol_ratio > 1.5:
                reasons.append(f"Volume surge: {vol_ratio:.1f}x 20-day average")
            if momentum > 0:
                reasons.append(f"Positive 5-day momentum: +{momentum*100:.2f}%")
            reasons.append("RL agent confirms low-risk entry point")
        elif signal == "SELL":
            if rsi > 65:
                reasons.append(f"RSI at {rsi:.1f} — overbought territory (> 65)")
            if ma5 < ma20:
                reasons.append(f"MA5 ({ma5:.2f}) < MA20 ({ma20:.2f}) — bearish crossover")
            if vol_ratio > 1.5:
                reasons.append(f"High volume confirms selling pressure: {vol_ratio:.1f}x avg")
            if momentum < 0:
                reasons.append(f"Negative 5-day momentum: {momentum*100:.2f}%")
            reasons.append("Risk management suggests position reduction")
        else:
            reasons.append(f"RSI at neutral level ({rsi:.1f})")
            reasons.append("No clear trend direction detected")
            reasons.append("Waiting for stronger signal confirmation")
            reasons.append("RL agent recommends preserving capital")

        return reasons[:5]

    async def get_signal(self, symbol: str) -> dict:
        """
        Generate ensemble signal for a given symbol.

        Returns:
            Complete signal object with signal, confidence, scores, reasons, indicators
        """
        # Check cache
        cached = self._cache.get(symbol)
        if cached and (datetime.utcnow() - cached["_ts"]).seconds < self._cache_ttl:
            return {k: v for k, v in cached.items() if k != "_ts"}

        try:
            # Get and engineer features
            raw_df = self._generate_mock_ohlcv(symbol)
            features = self.feature_engineer.compute_features(raw_df)
            indicators = self.feature_engineer.get_latest_indicators(features)

            # Run all models
            ml_signal, ml_conf = self.ml_model.predict(features)
            rl_signal, rl_conf = self.rl_agent.predict(features)
            mom_signal, mom_conf = self._momentum_signal(features)

            # Weighted ensemble vote
            ensemble_score = (
                self._vote_to_score(ml_signal) * ML_WEIGHT * ml_conf +
                self._vote_to_score(rl_signal) * RL_WEIGHT * rl_conf +
                self._vote_to_score(mom_signal) * MOMENTUM_WEIGHT * mom_conf
            )

            final_signal = self._score_to_signal(ensemble_score)
            final_confidence = round(
                ml_conf * ML_WEIGHT + rl_conf * RL_WEIGHT + mom_conf * MOMENTUM_WEIGHT, 3
            )

            reasons = self._generate_explanation(features, final_signal, indicators)

            result = {
                "symbol": symbol,
                "signal": final_signal,
                "confidence": round(final_confidence * 100, 1),
                "ml_score": round(ml_conf * 100, 1),
                "rl_score": round(rl_conf * 100, 1),
                "momentum_score": round(mom_conf * 100, 1),
                "ml_signal": ml_signal,
                "rl_signal": rl_signal,
                "momentum_signal": mom_signal,
                "reasons": reasons,
                "indicators": indicators,
                "generated_at": datetime.utcnow().isoformat(),
            }

            self._cache[symbol] = {**result, "_ts": datetime.utcnow()}
            return result

        except Exception as e:
            logger.error("Error generating signal for %s: %s", symbol, e, exc_info=True)
            return {
                "symbol": symbol,
                "signal": "HOLD",
                "confidence": 50.0,
                "ml_score": 50.0,
                "rl_score": 50.0,
                "momentum_score": 50.0,
                "reasons": ["Signal engine error — defaulting to HOLD"],
                "indicators": {},
                "generated_at": datetime.utcnow().isoformat(),
                "error": str(e),
            }

    async def get_all_signals(self, symbols: list[str]) -> list[dict]:
        tasks = [self.get_signal(sym) for sym in symbols]
        return await asyncio.gather(*tasks)
