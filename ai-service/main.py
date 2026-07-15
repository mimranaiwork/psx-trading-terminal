"""
PSX Trading Terminal — AI Signal Service
FastAPI microservice exposing ML/RL trading signals
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn
import logging
import os
from dotenv import load_dotenv

from models.signal_engine import SignalEngine
from models.ml_model import MLModel
from models.rl_agent import RLAgent
from models.feature_engineering import FeatureEngineer
from api.routes import router

load_dotenv()
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
logger = logging.getLogger("psx-ai")

app = FastAPI(
    title="PSX AI Signal Service",
    description="ML + RL powered trading signal engine for PSX equities",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize models at startup
signal_engine: Optional[SignalEngine] = None

@app.on_event("startup")
async def startup_event():
    global signal_engine
    logger.info("Initializing AI Signal Engine...")
    signal_engine = SignalEngine()
    await signal_engine.initialize()
    logger.info("AI Signal Engine ready ✓")
    app.state.signal_engine = signal_engine

@app.on_event("shutdown")
async def shutdown_event():
    logger.info("Shutting down AI service")

app.include_router(router, prefix="")

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "service": "PSX AI Signal Service",
        "models": ["ML (LSTM+XGBoost)", "RL (PPO)", "Momentum"],
        "version": "1.0.0"
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", "8000")),
        reload=os.getenv("ENV", "development") == "development",
        log_level="info",
    )
