from datetime import date
from typing import Optional
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database.session import get_db
from app.models.entities import HistoricalPrice, Market, MarketDemand, Crop
from app.schemas.schemas import PriceHistoryResponse, PriceCompareResponse, MarketPriceSnapshot, PricePoint

router = APIRouter(prefix="/prices", tags=["Prices"])


@router.get("/history", response_model=PriceHistoryResponse)
def get_price_history(
    crop_id: int = Query(..., gt=0, description="Crop ID"),
    market_id: int = Query(..., gt=0, description="Market ID"),
    start_date: Optional[date] = Query(None, description="Start date (YYYY-MM-DD)"),
    end_date: Optional[date] = Query(None, description="End date (YYYY-MM-DD)"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(100, ge=1, le=500, description="Records per page (max 500)"),
    db: Session = Depends(get_db)
):
    """Retrieve chronological daily market price history."""
    query = (
        db.query(HistoricalPrice)
        .filter(HistoricalPrice.crop_id == crop_id, HistoricalPrice.market_id == market_id)
    )

    if start_date:
        query = query.filter(HistoricalPrice.price_date >= start_date)
    if end_date:
        query = query.filter(HistoricalPrice.price_date <= end_date)

    total_records = query.count()
    offset = (page - 1) * limit
    records = (
        query.order_by(HistoricalPrice.price_date.asc())
        .offset(offset)
        .limit(limit)
        .all()
    )

    price_points = [
        PricePoint(
            price_date=r.price_date,
            min_price=float(r.min_price),
            max_price=float(r.max_price),
            modal_price=float(r.modal_price)
        )
        for r in records
    ]

    return PriceHistoryResponse(
        crop_id=crop_id,
        market_id=market_id,
        total_records=total_records,
        page=page,
        limit=limit,
        records=price_points
    )


@router.get("/compare", response_model=PriceCompareResponse)
def compare_market_prices(
    crop_id: int = Query(..., gt=0, description="Crop ID"),
    date_val: Optional[date] = Query(None, alias="date", description="Date to compare (default: latest)"),
    state: Optional[str] = Query(None, description="Optional state filter"),
    db: Session = Depends(get_db)
):
    """Compare prices and demand across simulated mandis for a given crop and date."""
    if date_val is None:
        # Get latest available date for this crop
        latest_rec = (
            db.query(HistoricalPrice.price_date)
            .filter(HistoricalPrice.crop_id == crop_id)
            .order_by(HistoricalPrice.price_date.desc())
            .first()
        )
        if not latest_rec:
            raise HTTPException(status_code=404, detail="No price records found for this crop.")
        date_val = latest_rec[0]

    # Query prices across markets on this date
    prices_query = (
        db.query(HistoricalPrice, Market)
        .join(Market, HistoricalPrice.market_id == Market.id)
        .filter(HistoricalPrice.crop_id == crop_id, HistoricalPrice.price_date == date_val)
    )

    if state:
        prices_query = prices_query.filter(Market.state.ilike(f"%{state}%"))

    price_rows = prices_query.all()

    # Fetch latest demand indices on this date
    snapshots = []
    for price_rec, market_rec in price_rows:
        demand = (
            db.query(MarketDemand)
            .filter(
                MarketDemand.crop_id == crop_id,
                MarketDemand.market_id == market_rec.id,
                MarketDemand.observation_date == date_val
            )
            .first()
        )

        snapshots.append(MarketPriceSnapshot(
            market_id=market_rec.id,
            market_name=market_rec.name,
            state=market_rec.state,
            district=market_rec.district,
            modal_price=float(price_rec.modal_price),
            min_price=float(price_rec.min_price),
            max_price=float(price_rec.max_price),
            demand_index=float(demand.demand_index) if demand else None,
            supply_index=float(demand.supply_index) if demand else None
        ))

    # Sort descending by modal_price
    snapshots.sort(key=lambda s: -s.modal_price)

    return PriceCompareResponse(
        crop_id=crop_id,
        comparison_date=date_val,
        markets=snapshots
    )
