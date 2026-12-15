import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_ready_endpoint():
    response = client.get("/ready")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ready"
    assert data["database"] == "connected"
    assert data["ml_models"] == "loaded"


def test_list_crops_endpoint():
    response = client.get("/api/crops")
    assert response.status_code == 200
    crops = response.json()
    assert len(crops) == 10
    assert any(c["slug"] == "rice" for c in crops)


def test_list_crops_with_season_filter():
    response = client.get("/api/crops?season=Kharif")
    assert response.status_code == 200
    crops = response.json()
    assert all("Kharif" in c["seasons"] or "All" in c["seasons"] for c in crops)


def test_list_markets_endpoint():
    response = client.get("/api/markets")
    assert response.status_code == 200
    markets = response.json()
    assert len(markets) == 20


def test_prices_history_endpoint():
    response = client.get("/api/prices/history?crop_id=1&market_id=1&page=1&limit=50")
    assert response.status_code == 200
    data = response.json()
    assert data["crop_id"] == 1
    assert data["market_id"] == 1
    assert len(data["records"]) == 50
    assert data["records"][0]["min_price"] <= data["records"][0]["modal_price"]


def test_prices_compare_endpoint():
    response = client.get("/api/prices/compare?crop_id=1")
    assert response.status_code == 200
    data = response.json()
    assert data["crop_id"] == 1
    assert len(data["markets"]) > 0
    assert "modal_price" in data["markets"][0]


def test_predict_endpoint_valid():
    payload = {
        "crop_id": 1,
        "market_id": 1,
        "horizon_days": 30
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["crop_id"] == 1
    assert data["market_id"] == 1
    assert data["predicted_price"] > 0
    assert data["lower_price"] <= data["predicted_price"]
    assert "prediction_id" in data


def test_predict_endpoint_invalid_crop():
    payload = {
        "crop_id": 9999,
        "market_id": 1,
        "horizon_days": 30
    }
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 404


def test_recommend_endpoint():
    payload = {
        "market_id": 1,
        "season": "Kharif",
        "acres": 5.0
    }
    response = client.post("/api/recommend", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "recommendations" in data
    assert len(data["recommendations"]) > 0
    top = data["recommendations"][0]
    assert top["rank"] == 1
    assert 0 <= top["score"] <= 100


def test_profit_endpoint():
    payload = {
        "acres": 5.0,
        "price_per_quintal": 2500.0,
        "yield_per_acre": 20.0,
        "cost_per_acre": 25000.0
    }
    response = client.post("/api/profit", json=payload)
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["revenue"] == 250000.0
    assert data["total_expense"] == 125000.0
    assert data["net_profit"] == 125000.0


def test_scenarios_endpoint():
    payload = {
        "acres": 5.0,
        "base_price": 2500.0,
        "base_yield": 20.0,
        "base_cost": 25000.0,
        "price_change_pct": 10.0,
        "weather_scenario": "Normal"
    }
    response = client.post("/api/scenarios", json=payload)
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["deltas"]["profit_difference"] == 25000.0


def test_risk_endpoint():
    payload = {
        "crop_id": 1,
        "market_id": 1,
        "window_days": 90
    }
    response = client.post("/api/risk", json=payload)
    assert response.status_code == 200
    data = response.json()["data"]
    assert data["risk_category"] in ["Low", "Medium", "High"]


def test_dashboard_endpoint():
    response = client.get("/api/dashboard?market_id=1")
    assert response.status_code == 200
    data = response.json()
    assert data["summary"]["total_crops"] == 10
    assert data["summary"]["total_markets"] == 20
    assert len(data["recent_price_trends"]) > 0


def test_model_metrics_endpoint():
    response = client.get("/api/model/metrics")
    assert response.status_code == 200
    data = response.json()
    assert "metrics" in data
    assert "horizons" in data["metrics"]


def test_reports_prediction_export():
    # 1. Create a prediction
    pred_res = client.post("/api/predict", json={"crop_id": 1, "market_id": 1, "horizon_days": 30})
    pred_id = pred_res.json()["data"]["prediction_id"]

    # 2. Export JSON report
    json_res = client.get(f"/api/reports/predictions/{pred_id}?format=json")
    assert json_res.status_code == 200
    assert json_res.json()["report"]["prediction_id"] == pred_id

    # 3. Export CSV report
    csv_res = client.get(f"/api/reports/predictions/{pred_id}?format=csv")
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]
    assert "Field,Value" in csv_res.text


def test_predict_trajectory_endpoint():
    payload = {
        "crop_id": 1,
        "market_id": 1,
        "horizon_days": 30
    }
    response = client.post("/api/predict/trajectory", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert len(data["trajectory"]) == 3
    assert [p["horizon_days"] for p in data["trajectory"]] == [30, 60, 90]


@pytest.mark.parametrize("horizon", [-30, 45, 365])
def test_predict_rejects_unsupported_horizon(horizon):
    response = client.post("/api/predict", json={"crop_id": 1, "market_id": 1, "horizon_days": horizon})
    assert response.status_code == 422
