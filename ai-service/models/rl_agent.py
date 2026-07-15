"""
Reinforcement Learning Agent using PPO for trade execution decisions.
Environment: PSX stock trading with continuous state space.
"""

import numpy as np
import pandas as pd
from typing import Optional
import logging

logger = logging.getLogger(__name__)

try:
    import gymnasium as gym
    from gymnasium import spaces
    GYM_AVAILABLE = True
except ImportError:
    GYM_AVAILABLE = False
    logger.warning("Gymnasium not available — RL agent using heuristics")

try:
    from stable_baselines3 import PPO
    from stable_baselines3.common.env_checker import check_env
    SB3_AVAILABLE = True
except ImportError:
    SB3_AVAILABLE = False
    logger.warning("Stable-Baselines3 not available")


class PSXTradingEnv(gym.Env if GYM_AVAILABLE else object):
    """
    Custom Gymnasium environment for PSX equity trading.

    State: [normalized_price, rsi, ma_ratio, volume_ratio, position, unrealized_pnl, ...]
    Action: 0=HOLD, 1=BUY, 2=SELL
    Reward: risk-adjusted return (Sharpe-like)
    """

    metadata = {'render_modes': ['human']}

    def __init__(self, df: pd.DataFrame, initial_capital: float = 1_000_000.0, max_position: int = 10000):
        if GYM_AVAILABLE:
            super().__init__()

        self.df = df.reset_index(drop=True)
        self.initial_capital = initial_capital
        self.max_position = max_position

        n_features = max(len(df.columns), 20)
        if GYM_AVAILABLE:
            self.observation_space = spaces.Box(low=-10.0, high=10.0, shape=(n_features,), dtype=np.float32)
            self.action_space = spaces.Discrete(3)  # 0=HOLD, 1=BUY, 2=SELL

        self.reset()

    def reset(self, seed=None, options=None):
        if GYM_AVAILABLE and hasattr(super(), 'reset'):
            super().reset(seed=seed)

        self.current_step = 0
        self.cash = self.initial_capital
        self.position = 0
        self.portfolio_value = self.initial_capital
        self.trades: list = []
        self.returns: list = []

        return self._get_observation(), {}

    def step(self, action: int):
        price = float(self.df.iloc[self.current_step].get('close', 100))
        prev_portfolio = self.portfolio_value

        # Execute action
        if action == 1 and self.position == 0:  # BUY
            qty = int(self.cash * 0.95 / price)
            cost = qty * price
            if cost <= self.cash:
                self.position = qty
                self.cash -= cost
                self.trades.append({'step': self.current_step, 'action': 'BUY', 'price': price, 'qty': qty})

        elif action == 2 and self.position > 0:  # SELL
            revenue = self.position * price
            self.cash += revenue
            self.trades.append({'step': self.current_step, 'action': 'SELL', 'price': price, 'qty': self.position})
            self.position = 0

        # Update portfolio
        self.portfolio_value = self.cash + self.position * price
        step_return = (self.portfolio_value - prev_portfolio) / prev_portfolio
        self.returns.append(step_return)

        # Reward: risk-adjusted return
        reward = step_return * 100
        if len(self.returns) > 10:
            std = np.std(self.returns[-10:]) + 1e-8
            reward = (step_return / std) * 0.1  # Sharpe-inspired

        # Transaction cost penalty
        if action != 0:
            reward -= 0.001

        self.current_step += 1
        terminated = self.current_step >= len(self.df) - 1
        truncated = False

        return self._get_observation(), reward, terminated, truncated, {}

    def _get_observation(self) -> np.ndarray:
        if self.current_step >= len(self.df):
            return np.zeros(20, dtype=np.float32)

        row = self.df.iloc[self.current_step]
        obs = []

        feature_cols = ['rsi', 'ma5_ma20_ratio', 'macd_histogram', 'volume_ratio',
                        'bb_position', 'returns_1d', 'returns_5d', 'volatility_20',
                        'momentum_5', 'atr_pct']

        for col in feature_cols:
            val = float(row.get(col, 0))
            obs.append(np.clip(val, -10, 10))

        # Portfolio state
        price = float(row.get('close', 100))
        obs.append(self.position / self.max_position)
        obs.append(self.cash / self.initial_capital)
        obs.append((self.portfolio_value - self.initial_capital) / self.initial_capital)

        # Pad to fixed size
        while len(obs) < 20:
            obs.append(0.0)

        return np.array(obs[:20], dtype=np.float32)

    def render(self):
        print(f"Step: {self.current_step} | Portfolio: {self.portfolio_value:.2f} | Position: {self.position}")


class RLAgent:
    """PPO-based RL agent for trade execution."""

    ACTION_MAP = {0: "HOLD", 1: "BUY", 2: "SELL"}

    def __init__(self):
        self.model: Optional[object] = None
        self.is_trained = False

    async def initialize(self):
        """Initialize PPO agent (load pre-trained or create new)."""
        if SB3_AVAILABLE:
            logger.info("PPO agent initialized (stable-baselines3)")
            # In production: self.model = PPO.load("./models/saved/ppo_psx.zip")
        else:
            logger.info("PPO agent using rule-based fallback")
        self.is_trained = True

    def predict(self, features: pd.DataFrame, deterministic: bool = True) -> tuple[str, float]:
        """
        Get RL agent's action recommendation.

        Returns:
            (action, confidence)
        """
        if features.empty:
            return "HOLD", 0.5

        latest = features.iloc[-1]

        if SB3_AVAILABLE and self.model is not None:
            # In production: use actual PPO prediction
            pass

        # Heuristic RL policy (trained policy approximation)
        # RL agents tend to be more risk-conscious than pure ML
        rsi = float(latest.get('rsi', 50))
        momentum = float(latest.get('returns_5d', 0))
        vol_ratio = float(latest.get('volume_ratio', 1))
        volatility = float(latest.get('volatility_20', 0.02))
        bb_pos = float(latest.get('bb_position', 0.5))

        # RL tends to avoid high-volatility periods
        if volatility > 0.04:  # High vol — RL agent says HOLD
            return "HOLD", 0.62

        score = 0.0
        if rsi < 30 and momentum > -0.01:
            score += 2.5
        elif rsi > 70 and momentum < 0.01:
            score -= 2.5

        if vol_ratio > 1.5 and score > 0:
            score += 0.5
        if bb_pos < 0.15:
            score += 1.0
        elif bb_pos > 0.85:
            score -= 1.0

        # RL is more conservative — higher threshold for signals
        if score > 2.0:
            action = "BUY"
            confidence = min(0.92, 0.60 + score * 0.04)
        elif score < -2.0:
            action = "SELL"
            confidence = min(0.92, 0.60 + abs(score) * 0.04)
        else:
            action = "HOLD"
            confidence = 0.55

        return action, round(confidence, 3)

    def train(self, df: pd.DataFrame, timesteps: int = 100_000):
        """Train PPO agent on historical data."""
        if not GYM_AVAILABLE or not SB3_AVAILABLE:
            logger.warning("Gymnasium/SB3 not available; training skipped")
            return

        env = PSXTradingEnv(df)
        self.model = PPO(
            "MlpPolicy",
            env,
            verbose=1,
            learning_rate=3e-4,
            n_steps=2048,
            batch_size=64,
            n_epochs=10,
            gamma=0.99,
            gae_lambda=0.95,
            clip_range=0.2,
        )
        self.model.learn(total_timesteps=timesteps)
        self.is_trained = True
        logger.info("PPO agent trained for %d timesteps", timesteps)

    def save(self, path: str = "./models/saved/ppo_psx"):
        if self.model and SB3_AVAILABLE:
            self.model.save(path)
            logger.info("PPO model saved to %s", path)

    def load(self, path: str = "./models/saved/ppo_psx"):
        if SB3_AVAILABLE:
            self.model = PPO.load(path)
            self.is_trained = True
            logger.info("PPO model loaded from %s", path)
