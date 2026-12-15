from typing import Literal
from datetime import date, datetime, timezone
from typing import Dict, List, Optional, Any
from pydantic import BaseModel, Field, ConfigDict


# Meta schema present on responses
class ResponseMeta(BaseModel):
    data_mode: str = "synthetic"
    disclaimer: str = "Demonstration only; not a real market forecast."
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


# Crops
class CropSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    name: str
    seasons: List[str]
    duration_days: int
    soil_preferences: Optional[Dict[str, Any]] = None
    weather_preferences: Optional[Dict[str, Any]] = None


# Markets
class MarketSchema(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    name: str
    state: str
    district: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    is_synthetic: bool = True


# Historical Prices
class PricePoint(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    price_date: date
    min_price: float
    max_price: float
    modal_price: float


class PriceHistoryResponse(BaseModel):
    crop_id: int
    market_id: int
    total_records: int
    page: int
    limit: int
    records: List[PricePoint]
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


# Price Comparison
class MarketPriceSnapshot(BaseModel):
    market_id: int
    market_name: str
    state: str
    district: str
    modal_price: float
    min_price: float
    max_price: float
    demand_index: Optional[float] = None
    supply_index: Optional[float] = None


class PriceCompareResponse(BaseModel):
    crop_id: int
    comparison_date: date
    markets: List[MarketPriceSnapshot]
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


# Forecasting
class PredictRequest(BaseModel):
    crop_id: int = Field(..., gt=0, description="Crop ID")
    market_id: int = Field(..., gt=0, description="Market ID")
    horizon_days: Literal[30, 60, 90] = Field(30, description="Forecast horizon in days")
    as_of_date: Optional[date] = Field(None, description="Cutoff date in YYYY-MM-DD")


class PredictResponse(BaseModel):
    data: Dict[str, Any]
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


# Recommendation
class RecommendRequest(BaseModel):
    market_id: int = Field(..., gt=0, description="Market ID")
    season: str = Field("Kharif", description="Season: Kharif, Rabi, or Zaid")
    acres: float = Field(5.0, gt=0, description="Cultivation acreage")
    soil_type: Optional[str] = Field(None, description="Optional soil classification")
    soil_ph: Optional[float] = Field(None, ge=0, le=14, description="Optional soil pH (0-14)")
    horizon_days: int = Field(60, description="Expected growth / forecast horizon")
    as_of_date: Optional[date] = None


class RecommendResponse(BaseModel):
    market: Dict[str, Any]
    query: Dict[str, Any]
    total_evaluated: int
    recommendations: List[Dict[str, Any]]
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


# Profit & Economics
class ProfitRequest(BaseModel):
    acres: float = Field(..., gt=0, description="Cultivated land in acres")
    price_per_quintal: float = Field(..., ge=0, description="Selling price per quintal in INR")
    yield_per_acre: float = Field(..., gt=0, description="Yield in quintals per acre")
    cost_per_acre: float = Field(..., ge=0, description="Cultivation cost per acre in INR")


class ProfitResponse(BaseModel):
    data: Dict[str, Any]
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


# What-If Scenario
class ScenarioRequest(BaseModel):
    acres: float = Field(..., gt=0)
    base_price: float = Field(..., ge=0)
    base_yield: float = Field(..., gt=0)
    base_cost: float = Field(..., ge=0)
    price_change_pct: float = Field(0.0, description="Price change percentage (-50% to +100%)")
    yield_change_pct: float = Field(0.0, description="Yield change percentage (-50% to +100%)")
    cost_change_pct: float = Field(0.0, description="Cost change percentage (-50% to +100%)")
    weather_scenario: Optional[str] = Field("Normal", description="Normal, Drought, Excess Rainfall, or Ideal Conditions")


class ScenarioResponse(BaseModel):
    data: Dict[str, Any]
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


# Risk
class RiskRequest(BaseModel):
    crop_id: int = Field(..., gt=0)
    market_id: int = Field(..., gt=0)
    window_days: int = Field(90, ge=14, le=365)
    as_of_date: Optional[date] = None


class RiskResponse(BaseModel):
    data: Dict[str, Any]
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


# Weather, Soil, Demand, Costs
class WeatherItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    observation_date: date
    temperature_c: float
    rainfall_mm: float
    humidity_pct: float


class WeatherResponse(BaseModel):
    market_id: int
    total_observations: int
    observations: List[WeatherItem]
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


class SoilItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    market_id: int
    soil_type: str
    ph: float
    suitability_metadata: Optional[Dict[str, Any]] = None


class DemandItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    observation_date: date
    demand_index: float
    supply_index: float


class CostResponse(BaseModel):
    crop_id: int
    market_id: int
    season: str
    year: int
    cost_breakdown: Dict[str, float]
    total_cost_per_acre: float
    yield_quintals_per_acre: float
    meta: ResponseMeta = Field(default_factory=ResponseMeta)


# Dashboard
class DashboardResponse(BaseModel):
    summary: Dict[str, Any]
    recent_price_trends: List[Dict[str, Any]]
    top_recommended_crops: List[Dict[str, Any]]
    mandi_highlights: List[Dict[str, Any]]
    meta: ResponseMeta = Field(default_factory=ResponseMeta)
