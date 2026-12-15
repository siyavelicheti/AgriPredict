from typing import List, Optional
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import Market, SoilData
from app.schemas.schemas import MarketSchema, SoilItem

router = APIRouter(tags=["Markets"])


@router.get("/markets", response_model=List[MarketSchema])
def list_markets(
    state: Optional[str] = Query(None, description="Filter by state"),
    district: Optional[str] = Query(None, description="Filter by district"),
    db: Session = Depends(get_db)
):
    """Retrieve simulated APMC mandi markets."""
    query = db.query(Market)
    if state:
        query = query.filter(Market.state.ilike(f"%{state}%"))
    if district:
        query = query.filter(Market.district.ilike(f"%{district}%"))
    return query.order_by(Market.id.asc()).all()


@router.get("/soil", response_model=List[SoilItem])
def get_soil_data(
    market_id: Optional[int] = Query(None, description="Filter soil data by market ID"),
    db: Session = Depends(get_db)
):
    """Retrieve regional soil classifications and pH levels."""
    query = db.query(SoilData)
    if market_id:
        query = query.filter(SoilData.market_id == market_id)
    return query.all()
