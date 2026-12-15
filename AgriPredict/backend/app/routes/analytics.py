from datetime import date
import json
import os
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models.entities import (
    WeatherData,
    MarketDemand,
    CultivationCost,
    CropYield,
    Crop,
    Market,
    HistoricalPrice
)
from app.schemas.schemas import (
    WeatherResponse,
    WeatherItem,
    DemandItem,
    CostResponse,
    ProfitRequest,
    ProfitResponse,
    RiskRequest,
    RiskResponse,
    ScenarioRequest,
    ScenarioResponse,
    DashboardResponse,
    ResponseMeta
)
from app.services.profit_service import compute_profit, compute_what_if_scenario
from app.services.risk_service import evaluate_price_risk
from ml.recommend import recommend_crops

router = APIRouter(tags=["Analytics & Economics"])


@router.get("/weather", response_model=WeatherResponse)
def get_weather_series(
    market_id: int = Query(..., gt=0),
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    limit: int = Query(90, ge=1, le=365),
    db: Session = Depends(get_db)
):
    """Retrieve simulated agrometeorological time series for a mandi."""
    query = db.query(WeatherData).filter(WeatherData.market_id == market_id)
    if start_date:
        query = query.filter(WeatherData.observation_date >= start_date)
    if end_date:
        query = query.filter(WeatherData.observation_date <= end_date)

    records = query.order_by(WeatherData.observation_date.desc()).limit(limit).all()
    # Return chronological order
    records = list(reversed(records))

    obs = [
        WeatherItem(
            observation_date=r.observation_date,
            temperature_c=r.temperature_c,
            rainfall_mm=r.rainfall_mm,
            humidity_pct=r.humidity_pct
        )
        for r in records
    ]

    return WeatherResponse(
        market_id=market_id,
        total_observations=len(obs),
        observations=obs,
        meta=ResponseMeta()
    )


@router.get("/demand", response_model=List[DemandItem])
def get_market_demand(
    crop_id: int = Query(..., gt=0),
    market_id: int = Query(..., gt=0),
    limit: int = Query(90, ge=1, le=365),
    db: Session = Depends(get_db)
):
    """Retrieve market demand and supply indices."""
    records = (
        db.query(MarketDemand)
        .filter(MarketDemand.crop_id == crop_id, MarketDemand.market_id == market_id)
        .order_by(MarketDemand.observation_date.desc())
        .limit(limit)
        .all()
    )
    records = list(reversed(records))
    return [
        DemandItem(
            observation_date=r.observation_date,
            demand_index=r.demand_index,
            supply_index=r.supply_index
        )
        for r in records
    ]


@router.get("/costs", response_model=CostResponse)
def get_cultivation_costs(
    crop_id: int = Query(..., gt=0),
    market_id: int = Query(..., gt=0),
    season: str = Query("Kharif"),
    year: Optional[int] = Query(None),
    db: Session = Depends(get_db)
):
    """Retrieve cultivation costs breakdown and yield assumptions."""
    query = (
        db.query(CultivationCost)
        .filter(
            CultivationCost.crop_id == crop_id,
            CultivationCost.market_id == market_id,
            CultivationCost.season.ilike(season)
        )
    )
    if year:
        query = query.filter(CultivationCost.year == year)

    cost_rec = query.order_by(CultivationCost.year.desc()).first()
    if not cost_rec:
        raise HTTPException(status_code=404, detail="No cultivation cost records found for criteria.")

    # Yield record
    yield_rec = (
        db.query(CropYield)
        .filter(
            CropYield.crop_id == crop_id,
            CropYield.market_id == market_id,
            CropYield.season.ilike(season),
            CropYield.year == cost_rec.year
        )
        .first()
    )
    yield_val = yield_rec.yield_quintals_per_acre if yield_rec else 20.0

    breakdown = {
        "seeds": float(cost_rec.seeds),
        "fertilizer": float(cost_rec.fertilizer),
        "labor": float(cost_rec.labor),
        "irrigation": float(cost_rec.irrigation),
        "other": float(cost_rec.other)
    }
    total_cost = sum(breakdown.values())

    return CostResponse(
        crop_id=crop_id,
        market_id=market_id,
        season=cost_rec.season,
        year=cost_rec.year,
        cost_breakdown=breakdown,
        total_cost_per_acre=round(total_cost, 2),
        yield_quintals_per_acre=float(yield_val),
        meta=ResponseMeta()
    )


@router.post("/profit", response_model=ProfitResponse)
def calculate_profit(request: ProfitRequest):
    """Calculates revenue, total cultivation expenses, net profit, ROI %, and break-even price."""
    try:
        data = compute_profit(
            acres=request.acres,
            price_per_quintal=request.price_per_quintal,
            yield_per_acre=request.yield_per_acre,
            cost_per_acre=request.cost_per_acre
        )
        return ProfitResponse(data=data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/scenarios", response_model=ScenarioResponse)
def simulate_scenario(request: ScenarioRequest):
    """What-if scenario simulation: tests sensitivity to price, yield, cost, and weather shifts."""
    try:
        data = compute_what_if_scenario(
            acres=request.acres,
            base_price=request.base_price,
            base_yield=request.base_yield,
            base_cost=request.base_cost,
            price_change_pct=request.price_change_pct,
            yield_change_pct=request.yield_change_pct,
            cost_change_pct=request.cost_change_pct,
            weather_scenario=request.weather_scenario
        )
        return ScenarioResponse(data=data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/risk", response_model=RiskResponse)
def calculate_risk(request: RiskRequest, db: Session = Depends(get_db)):
    """Computes price volatility, coefficient of variation, and relative risk classification."""
    try:
        data = evaluate_price_risk(
            db=db,
            crop_id=request.crop_id,
            market_id=request.market_id,
            window_days=request.window_days,
            as_of_date=request.as_of_date
        )
        return RiskResponse(data=data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard_summary(
    market_id: int = Query(1, gt=0, description="Mandi market ID for dashboard context"),
    db: Session = Depends(get_db)
):
    """High-level summary metrics, price trends, top crops, and mandi highlights."""
    total_crops = db.query(Crop).count()
    total_markets = db.query(Market).count()
    total_prices = db.query(HistoricalPrice).count()

    # Recent price trends for 3 benchmark crops (Rice, Wheat, Tomato)
    benchmark_crops = [1, 2, 5]
    trends = []
    for c_id in benchmark_crops:
        crop = db.query(Crop).filter(Crop.id == c_id).first()
        if not crop:
            continue
        recent = (
            db.query(HistoricalPrice.modal_price, HistoricalPrice.price_date)
            .filter(HistoricalPrice.crop_id == c_id, HistoricalPrice.market_id == market_id)
            .order_by(HistoricalPrice.price_date.desc())
            .limit(14)
            .all()
        )
        if recent:
            prices = [float(p[0]) for p in reversed(recent)]
            change = round(prices[-1] - prices[0], 2)
            pct_change = round((change / prices[0]) * 100.0, 1) if prices[0] > 0 else 0.0
            trends.append({
                "crop_id": c_id,
                "crop_name": crop.name,
                "latest_price": prices[-1],
                "change": change,
                "pct_change": pct_change,
                "sparkline": prices
            })

    # Top recommended crops in this market
    try:
        rec_data = recommend_crops(db=db, market_id=market_id, season="Kharif", acres=5.0)
        top_crops = rec_data["recommendations"][:5]
    except Exception:
        top_crops = []

    # Regional markets in this state
    market = db.query(Market).filter(Market.id == market_id).first()
    state_markets = (
        db.query(Market)
        .filter(Market.state == market.state if market else "Gujarat")
        .limit(4)
        .all()
    )
    mandi_highlights = [
        {"id": m.id, "name": m.name, "district": m.district, "state": m.state}
        for m in state_markets
    ]

    summary = {
        "total_crops": total_crops,
        "total_markets": total_markets,
        "total_observations": total_prices,
        "active_market": {"id": market.id, "name": market.name, "state": market.state} if market else None,
        "data_mode": "synthetic"
    }

    return DashboardResponse(
        summary=summary,
        recent_price_trends=trends,
        top_recommended_crops=top_crops,
        mandi_highlights=mandi_highlights,
        meta=ResponseMeta()
    )


@router.get("/model/metrics")
def get_model_evaluation_metrics():
    """Retrieve actual synthetic holdout evaluation metrics (MAE, RMSE, R2, MAPE)."""
    base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    metrics_path = os.path.join(base_dir, "saved_models", "model_metrics.json")

    if not os.path.exists(metrics_path):
        metrics_path = os.path.join("backend", "saved_models", "model_metrics.json")

    if not os.path.exists(metrics_path):
        raise HTTPException(status_code=404, detail="Model metrics artifact not found.")

    with open(metrics_path, "r", encoding="utf-8") as f:
        metrics = json.load(f)

    return {"metrics": metrics, "meta": ResponseMeta().model_dump()}
