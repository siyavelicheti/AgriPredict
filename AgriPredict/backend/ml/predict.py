"""Inference service for AgriPredict AI CPU forecasting models.

Loads trained scikit-learn regression pipelines once, caches repeat inference queries,
computes key feature drivers (explainability), and generates price forecasts with
empirical uncertainty intervals.
"""

import copy
import json
import math
import os
import time
from collections import OrderedDict
from datetime import date, timedelta
from typing import Dict, Any, Optional, Tuple, List
import joblib
import numpy as np
import pandas as pd
from sqlalchemy.orm import Session

from app.models.entities import HistoricalPrice, WeatherData, MarketDemand
from ml.preprocess import FEATURE_COLUMNS


class ForecastEngine:
    def __init__(self, models_dir: Optional[str] = None, cache_ttl_sec: int = 300):
        if models_dir is None:
            # Respect MODEL_DIR while resolving relative paths from the backend
            # directory, regardless of whether the app is launched at repo root.
            from app.config import settings

            base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
            configured_dir = settings.MODEL_DIR
            models_dir = (
                configured_dir
                if os.path.isabs(configured_dir)
                else os.path.join(base_dir, configured_dir)
            )
        self.models_dir = models_dir
        self.models: Dict[int, Any] = {}
        self.metrics: Dict[str, Any] = {}
        self.is_loaded = False
        self.cache_ttl_sec = cache_ttl_sec
        self._prediction_cache: OrderedDict[Tuple[int, int, int, str], Tuple[float, Dict[str, Any]]] = OrderedDict()
        self._cache_max_entries = 2048
        self.load_models()

    def load_models(self, force: bool = False):
        """Loads fitted pipelines and metrics into memory once (idempotent unless force=True)."""
        if self.is_loaded and not force:
            return

        metrics_file = os.path.join(self.models_dir, "model_metrics.json")
        if not os.path.exists(metrics_file):
            print(f"Warning: Model metrics not found at {metrics_file}. Run train_model first.")
            return

        with open(metrics_file, "r", encoding="utf-8") as f:
            self.metrics = json.load(f)

        loaded_models = {}
        for h in [30, 60, 90]:
            h_meta = self.metrics.get("horizons", {}).get(str(h), {})
            selected = h_meta.get("selected_model", "random_forest")
            candidates = [
                h_meta.get("model_filename"),
                f"{selected}_h{h}.joblib",
                f"best_model_h{h}.joblib",
                f"random_forest_h{h}.joblib",
            ]
            for fname in filter(None, candidates):
                model_path = os.path.join(self.models_dir, fname)
                if os.path.exists(model_path):
                    loaded_models[h] = joblib.load(model_path)
                    break

        self.models = loaded_models
        required_horizons = (30, 60, 90)
        self.is_loaded = all(horizon in self.models for horizon in required_horizons)
        self._prediction_cache.clear()
        if self.is_loaded:
            print("ForecastEngine loaded all 30-, 60-, and 90-day horizon models.")
        else:
            missing = [horizon for horizon in required_horizons if horizon not in self.models]
            print(f"Warning: Forecast models are incomplete; missing horizons: {missing}.")

    def clear_cache(self):
        self._prediction_cache.clear()

    def build_feature_vector(
        self,
        db: Session,
        crop_id: int,
        market_id: int,
        as_of_date: date
    ) -> Optional[pd.DataFrame]:
        """Extracts observations from DB up to as_of_date and computes required model features."""
        start_lookback = as_of_date - timedelta(days=45)

        prices = (
            db.query(HistoricalPrice)
            .filter(
                HistoricalPrice.crop_id == crop_id,
                HistoricalPrice.market_id == market_id,
                HistoricalPrice.price_date <= as_of_date,
                HistoricalPrice.price_date >= start_lookback
            )
            .order_by(HistoricalPrice.price_date.asc())
            .all()
        )

        if len(prices) < 30:
            return None

        price_series = pd.Series([float(p.modal_price) for p in prices])

        lag_1 = float(price_series.iloc[-1])
        lag_7 = float(price_series.iloc[-7]) if len(price_series) >= 7 else lag_1
        lag_14 = float(price_series.iloc[-14]) if len(price_series) >= 14 else lag_7
        lag_30 = float(price_series.iloc[-30]) if len(price_series) >= 30 else lag_14

        rolling_mean_7 = float(price_series.tail(7).mean())
        rolling_std_7 = float(price_series.tail(7).std()) if len(price_series) >= 7 else 0.0
        rolling_mean_30 = float(price_series.tail(30).mean())
        rolling_std_30 = float(price_series.tail(30).std()) if len(price_series) >= 30 else 0.0

        if math.isnan(rolling_std_7):
            rolling_std_7 = 0.0
        if math.isnan(rolling_std_30):
            rolling_std_30 = 0.0

        weather = (
            db.query(WeatherData)
            .filter(
                WeatherData.market_id == market_id,
                WeatherData.observation_date <= as_of_date
            )
            .order_by(WeatherData.observation_date.desc())
            .first()
        )
        temp_c = float(weather.temperature_c) if weather else 26.0
        rain_mm = float(weather.rainfall_mm) if weather else 0.0
        humid_pct = float(weather.humidity_pct) if weather else 60.0

        demand = (
            db.query(MarketDemand)
            .filter(
                MarketDemand.crop_id == crop_id,
                MarketDemand.market_id == market_id,
                MarketDemand.observation_date <= as_of_date
            )
            .order_by(MarketDemand.observation_date.desc())
            .first()
        )
        demand_idx = float(demand.demand_index) if demand else 55.0
        supply_idx = float(demand.supply_index) if demand else 50.0

        day_of_year = as_of_date.timetuple().tm_yday
        sin_day = math.sin(2 * math.pi * day_of_year / 365.25)
        cos_day = math.cos(2 * math.pi * day_of_year / 365.25)
        month = as_of_date.month

        feature_dict = {
            "crop_id": [crop_id],
            "market_id": [market_id],
            "lag_1": [lag_1],
            "lag_7": [lag_7],
            "lag_14": [lag_14],
            "lag_30": [lag_30],
            "rolling_mean_7": [rolling_mean_7],
            "rolling_std_7": [rolling_std_7],
            "rolling_mean_30": [rolling_mean_30],
            "rolling_std_30": [rolling_std_30],
            "temperature_c": [temp_c],
            "rainfall_mm": [rain_mm],
            "humidity_pct": [humid_pct],
            "demand_index": [demand_idx],
            "supply_index": [supply_idx],
            "sin_day": [sin_day],
            "cos_day": [cos_day],
            "month": [month]
        }

        return pd.DataFrame(feature_dict)[FEATURE_COLUMNS]

    def _compute_feature_drivers(self, X: pd.DataFrame, predicted_price: float) -> List[Dict[str, Any]]:
        """Derives interpretable agricultural market drivers for the forecast."""
        row = X.iloc[0]
        lag_1 = float(row["lag_1"])
        rolling_30 = float(row["rolling_mean_30"])
        demand_idx = float(row["demand_index"])
        supply_idx = float(row["supply_index"])
        rain_mm = float(row["rainfall_mm"])

        momentum_pct = ((lag_1 - rolling_30) / rolling_30 * 100.0) if rolling_30 > 0 else 0.0
        expected_change_pct = ((predicted_price - lag_1) / lag_1 * 100.0) if lag_1 > 0 else 0.0
        demand_supply_gap = demand_idx - supply_idx

        drivers = [
            {
                "factor": "30-Day Price Momentum",
                "value": f"{momentum_pct:+.1f}% vs 30d avg",
                "impact": "Bullish" if momentum_pct > 1.0 else ("Bearish" if momentum_pct < -1.0 else "Neutral"),
            },
            {
                "factor": "Demand / Supply Balance",
                "value": f"Demand {demand_idx:.0f} vs Supply {supply_idx:.0f}",
                "impact": "Bullish" if demand_supply_gap > 5 else ("Bearish" if demand_supply_gap < -5 else "Balanced"),
            },
            {
                "factor": "Recent Rainfall",
                "value": f"{rain_mm:.1f} mm",
                "impact": "Supply Risk" if rain_mm > 25.0 else "Normal",
            },
            {
                "factor": "Projected Horizon Shift",
                "value": f"{expected_change_pct:+.1f}% from latest modal",
                "impact": "Upward" if expected_change_pct > 0 else "Downward",
            },
        ]
        return drivers

    def predict(
        self,
        db: Session,
        crop_id: int,
        market_id: int,
        horizon_days: int = 30,
        as_of_date: Optional[date] = None
    ) -> Dict[str, Any]:
        """Generates forecast point prediction, feature drivers, and uncertainty intervals."""
        if not self.is_loaded:
            raise RuntimeError("Forecast models are not loaded. Ensure trained models exist in saved_models directory.")

        if as_of_date is None:
            latest_price = (
                db.query(HistoricalPrice)
                .filter(HistoricalPrice.crop_id == crop_id, HistoricalPrice.market_id == market_id)
                .order_by(HistoricalPrice.price_date.desc())
                .first()
            )
            as_of_date = latest_price.price_date if latest_price else date.today()

        cache_key = (crop_id, market_id, horizon_days, str(as_of_date))
        now = time.time()
        if cache_key in self._prediction_cache:
            ts, cached_payload = self._prediction_cache[cache_key]
            if now - ts < self.cache_ttl_sec:
                self._prediction_cache.move_to_end(cache_key)
                return copy.deepcopy(cached_payload)
            del self._prediction_cache[cache_key]

        supported_horizons = [30, 60, 90]
        closest_h = min(supported_horizons, key=lambda x: abs(x - horizon_days))
        model = self.models.get(closest_h)
        if model is None:
            raise ValueError(f"No trained model found for horizon {closest_h} days.")

        X = self.build_feature_vector(db, crop_id, market_id, as_of_date)
        if X is None:
            raise ValueError(f"Insufficient historical observations for crop_id={crop_id}, market_id={market_id} up to {as_of_date}.")

        raw_pred = float(model.predict(X)[0])
        predicted_price = round(max(10.0, raw_pred), 2)

        h_metrics = self.metrics.get("horizons", {}).get(str(closest_h), {})
        uncertainty = h_metrics.get("uncertainty", {})
        q10 = uncertainty.get("residual_q10", -150.0)
        q90 = uncertainty.get("residual_q90", 150.0)

        crop_q = uncertainty.get("by_crop", {}).get(str(crop_id))
        if crop_q:
            q10, q90 = predicted_price * crop_q["q10"], predicted_price * crop_q["q90"]
        q10, q90 = min(q10, 0.0), max(q90, 0.0)
        lower_price = round(max(0.0, predicted_price + q10), 2)
        upper_price = round(predicted_price + q90, 2)
        target_date = as_of_date + timedelta(days=horizon_days)

        result = {
            "crop_id": crop_id,
            "market_id": market_id,
            "as_of_date": str(as_of_date),
            "horizon_days": horizon_days,
            "closest_trained_horizon": closest_h,
            "target_date": str(target_date),
            "predicted_price": predicted_price,
            "lower_price": lower_price,
            "upper_price": upper_price,
            "currency": "INR",
            "price_unit": "₹/quintal",
            "model_version": self.metrics.get("model_version", "v1.0.0"),
            "selected_model": h_metrics.get("selected_model", "random_forest"),
            "uncertainty_coverage_pct": uncertainty.get("holdout_coverage_pct", 80.0),
            "feature_drivers": self._compute_feature_drivers(X, predicted_price),
            "input_snapshot": X.to_dict(orient="records")[0]
        }

        self._prediction_cache[cache_key] = (now, copy.deepcopy(result))
        self._prediction_cache.move_to_end(cache_key)
        while len(self._prediction_cache) > self._cache_max_entries:
            self._prediction_cache.popitem(last=False)
        return result


forecast_engine = ForecastEngine()
