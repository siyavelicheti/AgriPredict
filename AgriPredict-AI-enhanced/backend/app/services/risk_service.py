"""Risk and Volatility Evaluation Service for AgriPredict AI.

Calculates historical price coefficient of variation (CV = std / mean),
volatility categories (Low, Medium, High), and forecast uncertainty interval ratios.
"""

from datetime import date
from typing import Dict, Any, Optional
import numpy as np
from sqlalchemy.orm import Session

from app.models.entities import HistoricalPrice, Crop, Market


def evaluate_price_risk(
    db: Session,
    crop_id: int,
    market_id: int,
    window_days: int = 90,
    as_of_date: Optional[date] = None
) -> Dict[str, Any]:
    """Computes transparent price risk metrics from stored observations."""
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    market = db.query(Market).filter(Market.id == market_id).first()

    if not crop or not market:
        raise ValueError("Invalid crop_id or market_id.")

    query = (
        db.query(HistoricalPrice.modal_price, HistoricalPrice.price_date)
        .filter(HistoricalPrice.crop_id == crop_id, HistoricalPrice.market_id == market_id)
    )
    if as_of_date:
        query = query.filter(HistoricalPrice.price_date <= as_of_date)

    records = query.order_by(HistoricalPrice.price_date.desc()).limit(window_days).all()

    if len(records) < 14:
        return {
            "status": "insufficient_data",
            "message": f"Fewer than 14 price observations available in the last {window_days} days.",
            "sample_count": len(records)
        }

    prices = [float(r[0]) for r in records]
    mean_price = float(np.mean(prices))
    std_price = float(np.std(prices))
    min_observed = float(np.min(prices))
    max_observed = float(np.max(prices))

    # Coefficient of Variation (std / mean)
    cv = (std_price / mean_price) if mean_price > 0 else 0.0
    cv_pct = round(cv * 100.0, 2)

    # Heuristic Volatility Tiers
    if cv < 0.10:
        risk_category = "Low"
        explanation = f"Price is historically steady with a low coefficient of variation ({cv_pct}%)."
    elif cv <= 0.20:
        risk_category = "Medium"
        explanation = f"Price experiences moderate seasonal movements with {cv_pct}% volatility."
    else:
        risk_category = "High"
        explanation = f"Price displays high market fluctuation ({cv_pct}% volatility). Risk mitigation advised."

    return {
        "status": "success",
        "crop": {"id": crop.id, "slug": crop.slug, "name": crop.name},
        "market": {"id": market.id, "slug": market.slug, "name": market.name},
        "window_days": window_days,
        "sample_count": len(prices),
        "mean_price": round(mean_price, 2),
        "std_price": round(std_price, 2),
        "min_price": round(min_observed, 2),
        "max_price": round(max_observed, 2),
        "coefficient_of_variation_pct": cv_pct,
        "risk_category": risk_category,
        "thresholds": {
            "low_threshold_pct": "< 10.0%",
            "medium_threshold_pct": "10.0% – 20.0%",
            "high_threshold_pct": "> 20.0%"
        },
        "explanation": explanation
    }
