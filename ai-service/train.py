"""
PSX AI — Offline Training Script
Run this to train and save models before deploying.

Usage:
    python train.py --symbol OGDC --timesteps 200000
    python train.py --all --timesteps 100000
"""

import argparse
import logging
import asyncio
import os
import sys

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("psx-train")

PSX_SYMBOLS = ["OGDC", "PPL", "HBL", "UBL", "MCB", "LUCK", "ENGRO", "PSO"]


async def train_symbol(symbol: str, timesteps: int = 100_000):
    from models.feature_engineering import FeatureEngineer
    from models.ml_model import MLModel
    from models.rl_agent import RLAgent
    from models.signal_engine import SignalEngine
    import numpy as np
    import pandas as pd

    logger.info("Training models for %s", symbol)
    engine = SignalEngine()

    # Generate training data
    raw_df = engine._generate_mock_ohlcv(symbol, periods=1000)
    fe = FeatureEngineer()
    features = fe.compute_features(raw_df)

    # Create labels for ML (future 5-bar return direction)
    future_return = features['close'].shift(-5) / features['close'] - 1
    labels = pd.cut(future_return, bins=[-np.inf, -0.01, 0.01, np.inf], labels=[0, 1, 2])
    labels = labels.dropna().astype(int)
    features_clean = features.loc[labels.index]

    feature_cols = [c for c in features_clean.columns if c not in ['open', 'high', 'low', 'close', 'volume']]
    X = features_clean[feature_cols]
    y = labels

    # Train ML model
    ml = MLModel()
    await ml.initialize()
    ml.train(X, y)
    logger.info("ML model trained — %d samples, %d features", len(X), len(feature_cols))

    # Train RL agent
    rl = RLAgent()
    await rl.initialize()
    rl.train(features, timesteps=timesteps)
    logger.info("RL agent trained — %d timesteps", timesteps)

    # Save models
    os.makedirs("./models/saved", exist_ok=True)
    rl.save(f"./models/saved/ppo_{symbol.lower()}")
    logger.info("Models saved for %s ✓", symbol)


async def main():
    parser = argparse.ArgumentParser(description="PSX AI Model Trainer")
    parser.add_argument("--symbol", type=str, default="OGDC", help="Symbol to train on")
    parser.add_argument("--all", action="store_true", help="Train all symbols")
    parser.add_argument("--timesteps", type=int, default=100_000, help="RL training timesteps")
    args = parser.parse_args()

    symbols = PSX_SYMBOLS if args.all else [args.symbol.upper()]

    for sym in symbols:
        try:
            await train_symbol(sym, args.timesteps)
        except Exception as e:
            logger.error("Training failed for %s: %s", sym, e, exc_info=True)

    logger.info("Training complete for: %s", ", ".join(symbols))


if __name__ == "__main__":
    asyncio.run(main())
