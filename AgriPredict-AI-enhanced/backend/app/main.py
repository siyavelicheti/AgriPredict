from contextlib import asynccontextmanager
import logging
from datetime import datetime, timezone
from fastapi import FastAPI, status, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.config import settings
from app.database.session import SessionLocal
from app.routes import crops, markets, prices, forecast, recommendations, analytics
from ml.predict import forecast_engine

logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Load ML models once
    try:
        forecast_engine.load_models()
        if forecast_engine.is_loaded:
            logger.info("All forecast horizon models loaded successfully.")
        else:
            logger.warning("Forecast engine is not ready; one or more horizon models are missing.")
    except Exception:
        logger.exception("Could not load forecast models during startup.")
    yield
    # Shutdown logic if any


app = FastAPI(
    title="AgriPredict AI API",
    description="Intelligent Crop Price Prediction and Forecasting for Crop Selection (PS-9). All data is synthetic demonstration data.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Accept", "Content-Type"],
)


@app.get("/health", status_code=status.HTTP_200_OK, tags=["System"])
@app.get("/api/health", status_code=status.HTTP_200_OK, tags=["System"])
def health_check():
    """Liveness probe: verifies the API process is alive and responding."""
    return {
        "status": "healthy",
        "service": "agripredict-api",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "data_mode": settings.DATA_MODE,
        "disclaimer": "Demonstration only; all forecasts and data are synthetic."
    }


@app.get("/ready", status_code=status.HTTP_200_OK, tags=["System"])
@app.get("/api/ready", status_code=status.HTTP_200_OK, tags=["System"])
def readiness_check():
    """Readiness probe: checks both PostgreSQL and ML engine status. Returns 503 if unavailable."""
    db_status = "unavailable"
    try:
        with SessionLocal() as db:
            db.execute(text("SELECT 1"))
        db_status = "connected"
    except Exception:
        logger.exception("Readiness database check failed.")
        db_status = "error"

    models_status = "loaded" if forecast_engine.is_loaded else "unavailable"

    is_ready = (db_status == "connected") and (models_status == "loaded")

    payload = {
        "status": "ready" if is_ready else "not_ready",
        "database": db_status,
        "ml_models": models_status,
        "model_version": forecast_engine.metrics.get("model_version", "unknown"),
        "loaded_horizons": sorted(forecast_engine.models.keys()),
        "data_mode": settings.DATA_MODE,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }

    if not is_ready:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=payload)

    return payload


@app.get("/", tags=["System"])
def root():
    return {
        "name": "AgriPredict AI API",
        "docs": "/docs",
        "health": "/health",
        "ready": "/ready",
        "mode": settings.DATA_MODE
    }


# Mount all feature routers under /api
app.include_router(crops.router, prefix="/api")
app.include_router(markets.router, prefix="/api")
app.include_router(prices.router, prefix="/api")
app.include_router(forecast.router, prefix="/api")
app.include_router(recommendations.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
