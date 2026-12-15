import logging
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import Recommendation, Market
from app.schemas.schemas import RecommendRequest, RecommendResponse, ResponseMeta
from ml.recommend import recommend_crops

router = APIRouter(tags=["Recommendations"])


@router.post("/recommend", response_model=RecommendResponse)
def get_crop_recommendations(
    request: RecommendRequest,
    db: Session = Depends(get_db)
):
    """Rank suitable crops based on profitability, demand, weather, soil, and price stability."""
    market = db.query(Market).filter(Market.id == request.market_id).first()
    if not market:
        raise HTTPException(status_code=404, detail=f"Market with ID {request.market_id} not found.")

    try:
        rec_result = recommend_crops(
            db=db,
            market_id=request.market_id,
            season=request.season,
            acres=request.acres,
            soil_type=request.soil_type,
            soil_ph=request.soil_ph,
            horizon_days=request.horizon_days,
            as_of_date=request.as_of_date
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        logging.exception("Recommendation failed")
        raise HTTPException(status_code=500, detail="Recommendation failed.")

    # Persist recommendation query snapshot
    db_rec = Recommendation(
        market_id=request.market_id,
        input_snapshot=request.model_dump(),
        ranked_results=rec_result["recommendations"],
        model_version="heuristic-v1.0.0"
    )
    db.add(db_rec)
    db.commit()
    db.refresh(db_rec)

    return RecommendResponse(
        market=rec_result["market"],
        query=rec_result["query"],
        total_evaluated=rec_result["total_evaluated"],
        recommendations=rec_result["recommendations"],
        meta=ResponseMeta()
    )
