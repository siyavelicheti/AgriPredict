import pytest
from app.database.session import SessionLocal
from ml.predict import forecast_engine
from ml.recommend import recommend_crops
from app.services.profit_service import compute_profit, compute_what_if_scenario
from app.services.risk_service import evaluate_price_risk


@pytest.fixture(scope="module")
def db_session():
    session = SessionLocal()
    yield session
    session.close()


def test_forecast_engine_loaded():
    forecast_engine.load_models()
    assert forecast_engine.is_loaded is True
    assert 30 in forecast_engine.models
    assert 60 in forecast_engine.models
    assert 90 in forecast_engine.models


def test_prediction_output(db_session):
    forecast_engine.load_models()
    pred = forecast_engine.predict(
        db=db_session,
        crop_id=1,  # Rice
        market_id=1,  # Ahmedabad
        horizon_days=30
    )

    assert pred["crop_id"] == 1
    assert pred["market_id"] == 1
    assert pred["predicted_price"] > 0
    assert pred["lower_price"] <= pred["predicted_price"]
    assert pred["upper_price"] >= pred["predicted_price"]
    assert "target_date" in pred
    assert pred["currency"] == "INR"


def test_crop_recommendation(db_session):
    result = recommend_crops(
        db=db_session,
        market_id=1,
        season="Kharif",
        acres=5.0
    )

    assert "market" in result
    assert "recommendations" in result
    recs = result["recommendations"]
    assert len(recs) > 0

    # Ensure ranking is sorted descending by score
    scores = [r["score"] for r in recs]
    assert scores == sorted(scores, reverse=True)

    top_crop = recs[0]
    assert top_crop["rank"] == 1
    assert 0 <= top_crop["score"] <= 100
    assert "factor_scores" in top_crop
    assert "economics" in top_crop
    assert len(top_crop["reasons"]) > 0


def test_profit_calculation_formulas():
    # Example fixture from AGENTS.md:
    # 5 acres * 20 quintals/acre * ₹2,500 = ₹250,000 revenue
    # 5 acres * ₹25,000/acre = ₹125,000 total expense
    # Net profit = ₹125,000
    res = compute_profit(
        acres=5.0,
        price_per_quintal=2500.0,
        yield_per_acre=20.0,
        cost_per_acre=25000.0
    )

    assert res["production_quintals"] == 100.0
    assert res["revenue"] == 250000.0
    assert res["total_expense"] == 125000.0
    assert res["net_profit"] == 125000.0
    assert res["roi_pct"] == 100.0
    assert res["break_even_price"] == 1250.0


def test_what_if_scenario_simulation():
    res = compute_what_if_scenario(
        acres=5.0,
        base_price=2500.0,
        base_yield=20.0,
        base_cost=25000.0,
        price_change_pct=10.0,
        yield_change_pct=0.0,
        cost_change_pct=0.0
    )

    assert res["adjusted"]["price_per_quintal"] == 2750.0
    assert res["deltas"]["profit_difference"] == 25000.0


def test_price_risk_evaluation(db_session):
    risk = evaluate_price_risk(
        db=db_session,
        crop_id=1,
        market_id=1,
        window_days=90
    )

    assert risk["status"] == "success"
    assert risk["sample_count"] >= 14
    assert risk["coefficient_of_variation_pct"] >= 0
    assert risk["risk_category"] in ["Low", "Medium", "High"]
