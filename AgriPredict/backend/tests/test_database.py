import pytest
from app.database.session import SessionLocal
from app.models.entities import (
    Crop,
    Market,
    HistoricalPrice,
    WeatherData,
    MarketDemand,
    SoilData,
    CultivationCost,
    CropYield,
)


@pytest.fixture(scope="module")
def db_session():
    session = SessionLocal()
    yield session
    session.close()


def test_crops_table_seeded(db_session):
    crops = db_session.query(Crop).all()
    assert len(crops) == 10
    slugs = {c.slug for c in crops}
    expected = {"rice", "wheat", "maize", "cotton", "tomato", "onion", "potato", "soybean", "groundnut", "sugarcane"}
    assert slugs == expected
    for c in crops:
        assert c.duration_days > 0
        assert isinstance(c.seasons, list)


def test_markets_table_seeded(db_session):
    markets = db_session.query(Market).all()
    assert len(markets) == 20
    states = {m.state for m in markets}
    expected_states = {"Gujarat", "Andhra Pradesh", "Maharashtra", "Punjab", "Uttar Pradesh"}
    assert states == expected_states
    for m in markets:
        assert m.is_synthetic is True
        assert m.latitude is not None
        assert m.longitude is not None


def test_historical_prices_integrity(db_session):
    # Sample 100 price rows and check constraints
    sample_prices = db_session.query(HistoricalPrice).limit(100).all()
    assert len(sample_prices) == 100
    for p in sample_prices:
        assert p.min_price <= p.modal_price <= p.max_price
        assert p.min_price > 0


def test_weather_data_integrity(db_session):
    weather_sample = db_session.query(WeatherData).limit(100).all()
    assert len(weather_sample) == 100
    for w in weather_sample:
        assert w.rainfall_mm >= 0
        assert 0 <= w.humidity_pct <= 100


def test_demand_integrity(db_session):
    demand_sample = db_session.query(MarketDemand).limit(100).all()
    assert len(demand_sample) == 100
    for d in demand_sample:
        assert 0 <= d.demand_index <= 100
        assert 0 <= d.supply_index <= 100


def test_soil_data_integrity(db_session):
    soils = db_session.query(SoilData).all()
    assert len(soils) == 20
    for s in soils:
        assert 0 <= s.ph <= 14
