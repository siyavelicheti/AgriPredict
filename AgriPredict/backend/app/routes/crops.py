from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import Crop
from app.schemas.schemas import CropSchema, ResponseMeta

router = APIRouter(prefix="/crops", tags=["Crops"])


@router.get("", response_model=List[CropSchema])
def list_crops(
    season: Optional[str] = Query(None, description="Optional season filter: Kharif, Rabi, Zaid"),
    db: Session = Depends(get_db)
):
    """Retrieve all simulated crops with durations, soil, and weather preferences."""
    query = db.query(Crop)
    if season:
        season_norm = season.capitalize()
        crops = query.all()
        # Filter JSONB array
        return [c for c in crops if season_norm in c.seasons or "All" in c.seasons]
    return query.order_by(Crop.id.asc()).all()


@router.get("/{crop_id}", response_model=CropSchema)
def get_crop_by_id(crop_id: int, db: Session = Depends(get_db)):
    """Retrieve a single crop by ID."""
    crop = db.query(Crop).filter(Crop.id == crop_id).first()
    if not crop:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail=f"Crop with ID {crop_id} not found.")
    return crop
