import csv
import logging
import io
from datetime import date
from typing import Optional, List
from fastapi import APIRouter, Depends, Query, HTTPException, Response
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.entities import Prediction, Crop, Market
from app.schemas.schemas import PredictRequest, PredictResponse, ResponseMeta
from ml.predict import forecast_engine
from app.utils.rate_limit import limit_predictions

router = APIRouter(tags=["Forecast"])


@router.post("/predict", response_model=PredictResponse, dependencies=[Depends(limit_predictions)])
def generate_forecast(
    request: PredictRequest,
    db: Session = Depends(get_db)
):
    """Generates price forecast for 30, 60, or 90 days ahead and persists to the database."""
    # Validate crop and market exist
    crop = db.query(Crop).filter(Crop.id == request.crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail=f"Crop with ID {request.crop_id} not found.")

    market = db.query(Market).filter(Market.id == request.market_id).first()
    if not market:
        raise HTTPException(status_code=404, detail=f"Market with ID {request.market_id} not found.")

    try:
        prediction_result = forecast_engine.predict(
            db=db,
            crop_id=request.crop_id,
            market_id=request.market_id,
            horizon_days=request.horizon_days,
            as_of_date=request.as_of_date
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        logging.exception("Forecast failed")
        raise HTTPException(status_code=500, detail="Forecasting failed.")

    # Reuse an identical stored forecast instead of inserting a duplicate
    db_prediction = db.query(Prediction).filter_by(
        crop_id=request.crop_id,
        market_id=request.market_id,
        as_of_date=date.fromisoformat(prediction_result["as_of_date"]),
        horizon_days=request.horizon_days,
        model_version=prediction_result["model_version"],
    ).first()
    if db_prediction is None:
        db_prediction = Prediction(
            crop_id=request.crop_id,
            market_id=request.market_id,
            as_of_date=date.fromisoformat(prediction_result["as_of_date"]),
            horizon_days=request.horizon_days,
            target_date=date.fromisoformat(prediction_result["target_date"]),
            predicted_price=prediction_result["predicted_price"],
            lower_price=prediction_result["lower_price"],
            upper_price=prediction_result["upper_price"],
            model_version=prediction_result["model_version"],
            input_snapshot=prediction_result.get("input_snapshot")
        )
        db.add(db_prediction)
        db.commit()
        db.refresh(db_prediction)

    prediction_result["prediction_id"] = db_prediction.id
    prediction_result["crop_name"] = crop.name
    prediction_result["market_name"] = market.name

    return PredictResponse(data=prediction_result)


@router.get("/predictions")
def list_stored_predictions(
    crop_id: Optional[int] = Query(None, description="Filter by crop ID"),
    market_id: Optional[int] = Query(None, description="Filter by market ID"),
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db)
):
    """Retrieve history of generated forecasts from the database."""
    query = db.query(Prediction, Crop.name.label("crop_name"), Market.name.label("market_name"))
    query = query.join(Crop, Prediction.crop_id == Crop.id).join(Market, Prediction.market_id == Market.id)

    if crop_id:
        query = query.filter(Prediction.crop_id == crop_id)
    if market_id:
        query = query.filter(Prediction.market_id == market_id)

    total = query.count()
    offset = (page - 1) * limit
    records = query.order_by(Prediction.created_at.desc()).offset(offset).limit(limit).all()

    output = []
    for pred, c_name, m_name in records:
        output.append({
            "id": pred.id,
            "crop_id": pred.crop_id,
            "crop_name": c_name,
            "market_id": pred.market_id,
            "market_name": m_name,
            "as_of_date": str(pred.as_of_date),
            "horizon_days": pred.horizon_days,
            "target_date": str(pred.target_date),
            "predicted_price": float(pred.predicted_price),
            "lower_price": float(pred.lower_price) if pred.lower_price else None,
            "upper_price": float(pred.upper_price) if pred.upper_price else None,
            "model_version": pred.model_version,
            "created_at": pred.created_at.isoformat()
        })

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "predictions": output,
        "meta": ResponseMeta().model_dump()
    }


@router.get("/reports/predictions/{prediction_id}")
def export_prediction_report(
    prediction_id: int,
    format: str = Query("json", pattern="^(json|csv)$"),
    db: Session = Depends(get_db)
):
    """Download forecast audit report in CSV or JSON format with synthetic disclaimer."""
    pred = (
        db.query(Prediction, Crop.name.label("crop_name"), Market.name.label("market_name"))
        .join(Crop, Prediction.crop_id == Crop.id)
        .join(Market, Prediction.market_id == Market.id)
        .filter(Prediction.id == prediction_id)
        .first()
    )
    if not pred:
        raise HTTPException(status_code=404, detail="Prediction record not found.")

    p, c_name, m_name = pred

    report_data = {
        "report_type": "AgriPredict Harvest Price Forecast Audit",
        "prediction_id": p.id,
        "crop": c_name,
        "market": m_name,
        "forecast_horizon_days": p.horizon_days,
        "as_of_date": str(p.as_of_date),
        "target_harvest_date": str(p.target_date),
        "predicted_price_inr_quintal": float(p.predicted_price),
        "lower_bound_inr_quintal": float(p.lower_price) if p.lower_price else None,
        "upper_bound_inr_quintal": float(p.upper_price) if p.upper_price else None,
        "model_version": p.model_version,
        "generated_at": p.created_at.isoformat(),
        "disclaimer": "SYNTHETIC DEMONSTRATION DATA ONLY. Not for actual agricultural or trading decisions."
    }

    if format == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow(["Field", "Value"])
        for k, v in report_data.items():
            # Escape formula text
            str_v = str(v)
            if str_v.startswith(("=", "+", "-", "@")):
                str_v = f"'{str_v}"
            writer.writerow([k, str_v])

        return Response(
            content=output.getvalue(),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename=forecast_report_{prediction_id}.csv"}
        )

    return {"report": report_data, "meta": ResponseMeta().model_dump()}


@router.post("/predict/trajectory", dependencies=[Depends(limit_predictions)])
def generate_forecast_trajectory(
    request: PredictRequest,
    db: Session = Depends(get_db)
):
    """Generates 30-, 60-, and 90-day trajectory points with uncertainty intervals in one call."""
    crop = db.query(Crop).filter(Crop.id == request.crop_id).first()
    if not crop:
        raise HTTPException(status_code=404, detail=f"Crop with ID {request.crop_id} not found.")

    market = db.query(Market).filter(Market.id == request.market_id).first()
    if not market:
        raise HTTPException(status_code=404, detail=f"Market with ID {request.market_id} not found.")

    points = []
    for h in [30, 60, 90]:
        try:
            res = forecast_engine.predict(
                db=db,
                crop_id=request.crop_id,
                market_id=request.market_id,
                horizon_days=h,
                as_of_date=request.as_of_date
            )
            points.append({
                "horizon_days": h,
                "target_date": res["target_date"],
                "predicted_price": res["predicted_price"],
                "lower_price": res["lower_price"],
                "upper_price": res["upper_price"],
                "selected_model": res["selected_model"],
                "uncertainty_coverage_pct": res["uncertainty_coverage_pct"],
            })
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

    return {
        "crop_id": crop.id,
        "crop_name": crop.name,
        "market_id": market.id,
        "market_name": market.name,
        "trajectory": points,
        "meta": ResponseMeta().model_dump()
    }
