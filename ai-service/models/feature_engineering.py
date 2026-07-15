"""
Feature Engineering for PSX trading signals.
Computes technical indicators from OHLCV data.
"""

import numpy as np
import pandas as pd
from typing import Optional
import logging

logger = logging.getLogger(__name__)


class FeatureEngineer:
    """Computes technical indicators and features for ML/RL models."""

    def __init__(self):
        self.feature_names: list[str] = []

    def compute_features(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Compute all technical features from OHLCV DataFrame.

        Args:
            df: DataFrame with columns [open, high, low, close, volume]

        Returns:
            DataFrame with all computed features
        """
        df = df.copy()
        df = df.sort_index()

        # Price-based indicators
        df = self._add_moving_averages(df)
        df = self._add_rsi(df)
        df = self._add_macd(df)
        df = self._add_bollinger_bands(df)
        df = self._add_atr(df)
        df = self._add_volume_indicators(df)
        df = self._add_momentum(df)
        df = self._add_price_patterns(df)

        # Drop NaN rows from indicator computation
        df = df.dropna()

        self.feature_names = [c for c in df.columns if c not in ['open', 'high', 'low', 'close', 'volume']]
        return df

    def _add_moving_averages(self, df: pd.DataFrame) -> pd.DataFrame:
        df['ma5'] = df['close'].rolling(5).mean()
        df['ma10'] = df['close'].rolling(10).mean()
        df['ma20'] = df['close'].rolling(20).mean()
        df['ma50'] = df['close'].rolling(50).mean()
        df['ema12'] = df['close'].ewm(span=12).mean()
        df['ema26'] = df['close'].ewm(span=26).mean()
        df['ma5_ma20_ratio'] = df['ma5'] / df['ma20']
        df['price_ma20_ratio'] = df['close'] / df['ma20']
        # Golden/death cross signals
        df['ma5_above_ma20'] = (df['ma5'] > df['ma20']).astype(int)
        df['ma20_above_ma50'] = (df['ma20'] > df['ma50']).astype(int)
        return df

    def _add_rsi(self, df: pd.DataFrame, period: int = 14) -> pd.DataFrame:
        delta = df['close'].diff()
        gain = delta.where(delta > 0, 0).rolling(period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(period).mean()
        rs = gain / loss.replace(0, np.finfo(float).eps)
        df['rsi'] = 100 - (100 / (1 + rs))
        df['rsi_oversold'] = (df['rsi'] < 30).astype(int)
        df['rsi_overbought'] = (df['rsi'] > 70).astype(int)
        return df

    def _add_macd(self, df: pd.DataFrame) -> pd.DataFrame:
        df['macd'] = df['ema12'] - df['ema26']
        df['macd_signal'] = df['macd'].ewm(span=9).mean()
        df['macd_histogram'] = df['macd'] - df['macd_signal']
        df['macd_bullish'] = (df['macd'] > df['macd_signal']).astype(int)
        return df

    def _add_bollinger_bands(self, df: pd.DataFrame, period: int = 20) -> pd.DataFrame:
        rolling = df['close'].rolling(period)
        df['bb_upper'] = rolling.mean() + 2 * rolling.std()
        df['bb_lower'] = rolling.mean() - 2 * rolling.std()
        df['bb_width'] = (df['bb_upper'] - df['bb_lower']) / rolling.mean()
        df['bb_position'] = (df['close'] - df['bb_lower']) / (df['bb_upper'] - df['bb_lower']).replace(0, np.finfo(float).eps)
        return df

    def _add_atr(self, df: pd.DataFrame, period: int = 14) -> pd.DataFrame:
        hl = df['high'] - df['low']
        hc = (df['high'] - df['close'].shift()).abs()
        lc = (df['low'] - df['close'].shift()).abs()
        tr = pd.concat([hl, hc, lc], axis=1).max(axis=1)
        df['atr'] = tr.rolling(period).mean()
        df['atr_pct'] = df['atr'] / df['close']
        return df

    def _add_volume_indicators(self, df: pd.DataFrame) -> pd.DataFrame:
        df['volume_ma20'] = df['volume'].rolling(20).mean()
        df['volume_ratio'] = df['volume'] / df['volume_ma20'].replace(0, np.finfo(float).eps)
        df['volume_surge'] = (df['volume_ratio'] > 2.0).astype(int)
        # On-Balance Volume
        df['obv'] = (np.sign(df['close'].diff()) * df['volume']).cumsum()
        df['obv_ma10'] = df['obv'].rolling(10).mean()
        return df

    def _add_momentum(self, df: pd.DataFrame) -> pd.DataFrame:
        df['returns_1d'] = df['close'].pct_change(1)
        df['returns_5d'] = df['close'].pct_change(5)
        df['returns_10d'] = df['close'].pct_change(10)
        df['returns_20d'] = df['close'].pct_change(20)
        df['momentum_5'] = df['close'] / df['close'].shift(5)
        df['momentum_10'] = df['close'] / df['close'].shift(10)
        # Volatility
        df['volatility_10'] = df['returns_1d'].rolling(10).std()
        df['volatility_20'] = df['returns_1d'].rolling(20).std()
        return df

    def _add_price_patterns(self, df: pd.DataFrame) -> pd.DataFrame:
        # Candlestick body/wick ratios
        df['body_size'] = (df['close'] - df['open']).abs() / (df['high'] - df['low']).replace(0, 1)
        df['upper_wick'] = (df['high'] - df[['open', 'close']].max(axis=1)) / (df['high'] - df['low']).replace(0, 1)
        df['lower_wick'] = (df[['open', 'close']].min(axis=1) - df['low']) / (df['high'] - df['low']).replace(0, 1)
        df['is_bullish_candle'] = (df['close'] > df['open']).astype(int)
        # Consecutive candles
        df['consecutive_up'] = (df['is_bullish_candle'].groupby(
            (df['is_bullish_candle'] != df['is_bullish_candle'].shift()).cumsum()
        ).cumcount() + 1) * df['is_bullish_candle']
        return df

    def get_latest_indicators(self, df: pd.DataFrame) -> dict:
        """Return the most recent indicator values for explanation engine."""
        if df.empty:
            return {}
        row = df.iloc[-1]
        return {
            "RSI": round(float(row.get('rsi', 50)), 2),
            "MA5": round(float(row.get('ma5', 0)), 2),
            "MA20": round(float(row.get('ma20', 0)), 2),
            "MACD": round(float(row.get('macd', 0)), 2),
            "BB_Width": round(float(row.get('bb_width', 0)) * 100, 2),
            "Volume_Ratio": round(float(row.get('volume_ratio', 1)), 2),
            "ATR_Pct": round(float(row.get('atr_pct', 0)) * 100, 2),
            "Momentum_5D": round(float(row.get('momentum_5', 1)) - 1, 4),
        }
