"""Multi-factor crop selection and recommendation ranking engine for AgriPredict AI.

Combines projected harvest profitability, market demand, agro-climatic weather suitability,
soil suitability, and price stability into a transparent, normalized 0-100 score.
All heuristics are prototype scoring rules for demonstration.
"""

from datetime import date
from typing import Dict, List, Any, Optional
import numpy as np
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.models.entities import (
    Crop,
    Market,
    SoilData,
    WeatherData,
    MarketDemand,
    CultivationCost,
    CropYield,
    HistoricalPrice
)
from ml.predict import forecast_engine


def calculate_profitability_metrics(
    acres: float,
    price_per_quintal: float,
    yield_per_acre: float,
    cost_per_acre: float
) -> Dict[str, Any]:
    """Calculates production, revenue, total expenses, net profit, ROI %, and break-even price."""
    production_quintals = round(acres * yield_per_acre, 2)
    revenue = round(production_quintals * price_per_quintal, 2)
    total_expense = round(acres * cost_per_acre, 2)
    net_profit = round(revenue - total_expense, 2)
    roi_pct = round((net_profit / total_expense) * 100.0, 2) if total_expense > 0 else None
    break_even_price = round(total_expense / production_quintals, 2) if production_quintals > 0 else None

    return {
        "acres": acres,
        "yield_per_acre": yield_per_acre,
        "cost_per_acre": cost_per_acre,
        "production_quintals": production_quintals,
        "revenue": revenue,
        "total_expense": total_expense,
        "net_profit": net_profit,
        "net_profit_per_acre": round(net_profit / acres, 2) if acres > 0 else 0.0,
        "roi_pct": roi_pct,
        "break_even_price": break_even_price,
        "currency": "INR"
    }


def recommend_crops(
    db: Session,
    market_id: int,
    season: str,
    acres: float = 5.0,
    soil_type: Optional[str] = None,
    soil_ph: Optional[float] = None,
    horizon_days: int = 60,
    as_of_date: Optional[date] = None
) -> Dict[str, Any]:
    """Ranks suitable crops using multi-factor normalized scoring."""
    # 1. Fetch market details and regional soil
    market = db.query(Market).filter(Market.id == market_id).first()
    if not market:
        raise ValueError(f"Market with id {market_id} not found.")

    if not soil_type or soil_ph is None:
        regional_soil = db.query(SoilData).filter(SoilData.market_id == market_id).first()
        if regional_soil:
            soil_type = soil_type or regional_soil.soil_type
            soil_ph = soil_ph if soil_ph is not None else regional_soil.ph
        else:
            soil_type = soil_type or "Alluvial"
            soil_ph = soil_ph if soil_ph is not None else 7.0

    # 2. Latest weather conditions
    recent_weather = (
        db.query(WeatherData)
        .filter(WeatherData.market_id == market_id)
        .order_by(WeatherData.observation_date.desc())
        .first()
    )
    current_temp = recent_weather.temperature_c if recent_weather else 26.0
    current_rain = recent_weather.rainfall_mm if recent_weather else 20.0

    # 3. Filter eligible crops matching season
    season_norm = season.capitalize()
    crops = db.query(Crop).all()
    candidate_crops = [c for c in crops if season_norm in c.seasons or "All" in c.seasons]

    if not candidate_crops:
        # Fallback to all crops if none match specified season
        candidate_crops = crops

    candidates_evaluated = []

    # Calculate raw metrics for all candidates
    for crop in candidate_crops:
        # Expected harvest price via ML forecast engine
        try:
            pred = forecast_engine.predict(
                db=db,
                crop_id=crop.id,
                market_id=market_id,
                horizon_days=horizon_days,
                as_of_date=as_of_date
            )
            expected_price = pred["predicted_price"]
            price_uncertainty = pred.get("uncertainty_coverage_pct", 80.0)
        except Exception:
            # Fallback to latest price
            latest_p = (
                db.query(HistoricalPrice)
                .filter(HistoricalPrice.crop_id == crop.id, HistoricalPrice.market_id == market_id)
                .order_by(HistoricalPrice.price_date.desc())
                .first()
            )
            expected_price = float(latest_p.modal_price) if latest_p else 2500.0
            price_uncertainty = 70.0

        # Latest yield assumption
        crop_yield_rec = (
            db.query(CropYield)
            .filter(CropYield.crop_id == crop.id, CropYield.market_id == market_id)
            .order_by(CropYield.year.desc())
            .first()
        )
        yield_val = float(crop_yield_rec.yield_quintals_per_acre) if crop_yield_rec else 20.0

        # Latest cultivation cost assumption
        cost_rec = (
            db.query(CultivationCost)
            .filter(CultivationCost.crop_id == crop.id, CultivationCost.market_id == market_id)
            .order_by(CultivationCost.year.desc())
            .first()
        )
        if cost_rec:
            total_cost_acre = float(cost_rec.seeds + cost_rec.fertilizer + cost_rec.labor + cost_rec.irrigation + cost_rec.other)
        else:
            total_cost_acre = 25000.0

        # Latest demand index
        demand_rec = (
            db.query(MarketDemand)
            .filter(MarketDemand.crop_id == crop.id, MarketDemand.market_id == market_id)
            .order_by(MarketDemand.observation_date.desc())
            .first()
        )
        demand_index = float(demand_rec.demand_index) if demand_rec else 50.0

        # Historical price volatility (std/mean) over last 90 days
        price_history = (
            db.query(HistoricalPrice.modal_price)
            .filter(HistoricalPrice.crop_id == crop.id, HistoricalPrice.market_id == market_id)
            .order_by(HistoricalPrice.price_date.desc())
            .limit(90)
            .all()
        )
        if price_history and len(price_history) >= 10:
            prices = [float(p[0]) for p in price_history]
            mean_p = float(np.mean(prices))
            std_p = float(np.std(prices))
            volatility = (std_p / mean_p) if mean_p > 0 else 0.15
        else:
            volatility = 0.12

        # Profit metrics
        profit_metrics = calculate_profitability_metrics(
            acres=acres,
            price_per_quintal=expected_price,
            yield_per_acre=yield_val,
            cost_per_acre=total_cost_acre
        )

        # Weather Suitability Score (0-100)
        weather_score = 60.0
        w_pref = crop.weather_preferences or {}
        temp_range = w_pref.get("temp_range_c", [15.0, 35.0])
        if temp_range[0] <= current_temp <= temp_range[1]:
            weather_score += 25.0
        else:
            diff = min(abs(current_temp - temp_range[0]), abs(current_temp - temp_range[1]))
            weather_score = max(20.0, weather_score - diff * 4.0)

        min_rain = w_pref.get("min_rainfall_mm", 50.0)
        if current_rain >= min_rain * 0.5:
            weather_score += 15.0

        weather_score = round(min(100.0, max(10.0, weather_score)), 1)

        # Soil Suitability Score (0-100)
        soil_score = 30.0
        s_pref = crop.soil_preferences or {}
        pref_soils = s_pref.get("preferred_soils", [])
        if any(s.lower() in soil_type.lower() for s in pref_soils):
            soil_score += 40.0
        else:
            soil_score += 15.0

        opt_ph = s_pref.get("optimal_ph", [6.0, 7.5])
        if opt_ph[0] <= soil_ph <= opt_ph[1]:
            soil_score += 30.0
        else:
            ph_diff = min(abs(soil_ph - opt_ph[0]), abs(soil_ph - opt_ph[1]))
            soil_score = max(15.0, soil_score + max(0.0, 30.0 - ph_diff * 20.0))

        soil_score = round(min(100.0, max(10.0, soil_score)), 1)

        # Price Stability Score (0-100)
        # Volatility < 10% is excellent stability, > 25% is high risk
        stability_score = round(float(np.clip(100.0 - (volatility * 350.0), 10.0, 95.0)), 1)

        # Risk Classification
        if volatility < 0.10:
            risk_category = "Low"
        elif volatility <= 0.20:
            risk_category = "Medium"
        else:
            risk_category = "High"

        candidates_evaluated.append({
            "crop": crop,
            "expected_price": expected_price,
            "yield_val": yield_val,
            "total_cost_acre": total_cost_acre,
            "profit_metrics": profit_metrics,
            "demand_score": round(demand_index, 1),
            "weather_score": weather_score,
            "soil_score": soil_score,
            "stability_score": stability_score,
            "volatility": round(volatility, 3),
            "risk_category": risk_category
        })

    # Normalize Profitability Score across candidates (0-100)
    profits = [c["profit_metrics"]["net_profit_per_acre"] for c in candidates_evaluated]
    min_prof = min(profits)
    max_prof = max(profits)
    prof_range = max_prof - min_prof if max_prof > min_prof else 1.0

    scored_results = []
    for item in candidates_evaluated:
        c = item["crop"]
        net_acre = item["profit_metrics"]["net_profit_per_acre"]
        norm_profit = round(((net_acre - min_prof) / prof_range) * 100.0, 1)

        # Multi-factor formula:
        # Score = 0.35 * profit + 0.20 * demand + 0.15 * weather + 0.15 * soil + 0.15 * stability
        final_score = round(
            0.35 * norm_profit +
            0.20 * item["demand_score"] +
            0.15 * item["weather_score"] +
            0.15 * item["soil_score"] +
            0.15 * item["stability_score"],
            1
        )

        reasons = []
        if norm_profit >= 70:
            reasons.append(f"High projected net return of ₹{net_acre:,.0f}/acre.")
        elif norm_profit <= 30:
            reasons.append(f"Modest projected margin of ₹{net_acre:,.0f}/acre.")

        if item["soil_score"] >= 75:
            reasons.append(f"Excellent match for local {soil_type} soil (pH {soil_ph}).")
        if item["demand_score"] >= 60:
            reasons.append(f"Favorable mandi demand signal ({item['demand_score']}/100).")
        if item["stability_score"] >= 65:
            reasons.append(f"Stable historical mandi prices ({item['risk_category']} risk).")

        scored_results.append({
            "crop_id": c.id,
            "crop_slug": c.slug,
            "crop_name": c.name,
            "duration_days": c.duration_days,
            "score": final_score,
            "factor_scores": {
                "profitability": norm_profit,
                "demand": item["demand_score"],
                "weather_suitability": item["weather_score"],
                "soil_suitability": item["soil_score"],
                "price_stability": item["stability_score"]
            },
            "weights": {
                "profitability": 0.35,
                "demand": 0.20,
                "weather_suitability": 0.15,
                "soil_suitability": 0.15,
                "price_stability": 0.15
            },
            "economics": item["profit_metrics"],
            "expected_price": item["expected_price"],
            "risk": {
                "category": item["risk_category"],
                "volatility_pct": round(item["volatility"] * 100.0, 1)
            },
            "reasons": reasons
        })

    # Sort descending by score, deterministic tie-break by slug
    scored_results.sort(key=lambda x: (-x["score"], x["crop_slug"]))

    # Assign ranks
    for idx, r in enumerate(scored_results):
        r["rank"] = idx + 1

    return {
        "market": {
            "id": market.id,
            "name": market.name,
            "state": market.state,
            "district": market.district
        },
        "query": {
            "season": season_norm,
            "acres": acres,
            "soil_type": soil_type,
            "soil_ph": soil_ph,
            "horizon_days": horizon_days
        },
        "total_evaluated": len(scored_results),
        "recommendations": scored_results
    }
