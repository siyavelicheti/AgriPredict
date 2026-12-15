from datetime import datetime, timezone
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    Numeric,
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    CheckConstraint,
    Index,
    func
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import relationship
from app.database.base import Base


class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    seasons = Column(JSONB, nullable=False)
    duration_days = Column(Integer, nullable=False)
    soil_preferences = Column(JSONB, nullable=True)
    weather_preferences = Column(JSONB, nullable=True)

    __table_args__ = (
        CheckConstraint("duration_days > 0", name="ck_crop_duration_positive"),
    )

    prices = relationship("HistoricalPrice", back_populates="crop", cascade="all, delete-orphan")
    demands = relationship("MarketDemand", back_populates="crop", cascade="all, delete-orphan")
    costs = relationship("CultivationCost", back_populates="crop", cascade="all, delete-orphan")
    yields = relationship("CropYield", back_populates="crop", cascade="all, delete-orphan")


class Market(Base):
    __tablename__ = "markets"

    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(50), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    district = Column(String(100), nullable=False)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    is_synthetic = Column(Boolean, default=True, nullable=False)

    prices = relationship("HistoricalPrice", back_populates="market", cascade="all, delete-orphan")
    weather = relationship("WeatherData", back_populates="market", cascade="all, delete-orphan")
    demands = relationship("MarketDemand", back_populates="market", cascade="all, delete-orphan")
    soils = relationship("SoilData", back_populates="market", cascade="all, delete-orphan")
    costs = relationship("CultivationCost", back_populates="market", cascade="all, delete-orphan")
    yields = relationship("CropYield", back_populates="market", cascade="all, delete-orphan")


class HistoricalPrice(Base):
    __tablename__ = "historical_prices"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id", ondelete="CASCADE"), nullable=False)
    market_id = Column(Integer, ForeignKey("markets.id", ondelete="CASCADE"), nullable=False)
    price_date = Column(Date, nullable=False)
    min_price = Column(Numeric(10, 2), nullable=False)
    max_price = Column(Numeric(10, 2), nullable=False)
    modal_price = Column(Numeric(10, 2), nullable=False)

    crop = relationship("Crop", back_populates="prices")
    market = relationship("Market", back_populates="prices")

    __table_args__ = (
        UniqueConstraint("crop_id", "market_id", "price_date", name="uq_historical_prices_crop_market_date"),
        CheckConstraint("min_price <= modal_price AND modal_price <= max_price", name="ck_price_order"),
        CheckConstraint("min_price >= 0", name="ck_price_nonnegative"),
        Index("ix_historical_prices_crop_market_date", "crop_id", "market_id", price_date.desc()),
    )


class WeatherData(Base):
    __tablename__ = "weather_data"

    id = Column(Integer, primary_key=True, index=True)
    market_id = Column(Integer, ForeignKey("markets.id", ondelete="CASCADE"), nullable=False)
    observation_date = Column(Date, nullable=False)
    temperature_c = Column(Float, nullable=False)
    rainfall_mm = Column(Float, nullable=False)
    humidity_pct = Column(Float, nullable=False)

    market = relationship("Market", back_populates="weather")

    __table_args__ = (
        UniqueConstraint("market_id", "observation_date", name="uq_weather_market_date"),
        CheckConstraint("rainfall_mm >= 0", name="ck_weather_rainfall_nonnegative"),
        CheckConstraint("humidity_pct >= 0 AND humidity_pct <= 100", name="ck_weather_humidity_range"),
        Index("ix_weather_market_date", "market_id", observation_date.desc()),
    )


class MarketDemand(Base):
    __tablename__ = "market_demand"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id", ondelete="CASCADE"), nullable=False)
    market_id = Column(Integer, ForeignKey("markets.id", ondelete="CASCADE"), nullable=False)
    observation_date = Column(Date, nullable=False)
    demand_index = Column(Float, nullable=False)
    supply_index = Column(Float, nullable=False)

    crop = relationship("Crop", back_populates="demands")
    market = relationship("Market", back_populates="demands")

    __table_args__ = (
        UniqueConstraint("crop_id", "market_id", "observation_date", name="uq_demand_crop_market_date"),
        CheckConstraint("demand_index >= 0 AND demand_index <= 100", name="ck_demand_index_range"),
        CheckConstraint("supply_index >= 0 AND supply_index <= 100", name="ck_supply_index_range"),
    )


class SoilData(Base):
    __tablename__ = "soil_data"

    id = Column(Integer, primary_key=True, index=True)
    market_id = Column(Integer, ForeignKey("markets.id", ondelete="CASCADE"), nullable=False)
    soil_type = Column(String(100), nullable=False)
    ph = Column(Float, nullable=False)
    suitability_metadata = Column(JSONB, nullable=True)

    market = relationship("Market", back_populates="soils")

    __table_args__ = (
        UniqueConstraint("market_id", "soil_type", name="uq_soil_market_type"),
        CheckConstraint("ph >= 0 AND ph <= 14", name="ck_soil_ph_range"),
    )


class CultivationCost(Base):
    __tablename__ = "cultivation_costs"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id", ondelete="CASCADE"), nullable=False)
    market_id = Column(Integer, ForeignKey("markets.id", ondelete="CASCADE"), nullable=False)
    season = Column(String(50), nullable=False)
    year = Column(Integer, nullable=False)
    seeds = Column(Numeric(10, 2), nullable=False, default=0)
    fertilizer = Column(Numeric(10, 2), nullable=False, default=0)
    labor = Column(Numeric(10, 2), nullable=False, default=0)
    irrigation = Column(Numeric(10, 2), nullable=False, default=0)
    other = Column(Numeric(10, 2), nullable=False, default=0)

    crop = relationship("Crop", back_populates="costs")
    market = relationship("Market", back_populates="costs")

    __table_args__ = (
        UniqueConstraint("crop_id", "market_id", "season", "year", name="uq_costs_crop_market_season_year"),
        CheckConstraint("seeds >= 0 AND fertilizer >= 0 AND labor >= 0 AND irrigation >= 0 AND other >= 0", name="ck_costs_nonnegative"),
    )


class CropYield(Base):
    __tablename__ = "crop_yields"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id", ondelete="CASCADE"), nullable=False)
    market_id = Column(Integer, ForeignKey("markets.id", ondelete="CASCADE"), nullable=False)
    season = Column(String(50), nullable=False)
    year = Column(Integer, nullable=False)
    yield_quintals_per_acre = Column(Float, nullable=False)

    crop = relationship("Crop", back_populates="yields")
    market = relationship("Market", back_populates="yields")

    __table_args__ = (
        UniqueConstraint("crop_id", "market_id", "season", "year", name="uq_yield_crop_market_season_year"),
        CheckConstraint("yield_quintals_per_acre > 0", name="ck_yield_positive"),
    )


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, ForeignKey("crops.id", ondelete="CASCADE"), nullable=False)
    market_id = Column(Integer, ForeignKey("markets.id", ondelete="CASCADE"), nullable=False)
    as_of_date = Column(Date, nullable=False)
    horizon_days = Column(Integer, nullable=False)
    target_date = Column(Date, nullable=False)
    predicted_price = Column(Numeric(10, 2), nullable=False)
    lower_price = Column(Numeric(10, 2), nullable=True)
    upper_price = Column(Numeric(10, 2), nullable=True)
    model_version = Column(String(50), nullable=False)
    input_snapshot = Column(JSONB, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)

    crop = relationship("Crop")
    market = relationship("Market")

    __table_args__ = (
        Index("ix_predictions_crop_market_created", "crop_id", "market_id", created_at.desc()),
    )


class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    market_id = Column(Integer, ForeignKey("markets.id", ondelete="CASCADE"), nullable=False)
    input_snapshot = Column(JSONB, nullable=False)
    ranked_results = Column(JSONB, nullable=False)
    model_version = Column(String(50), nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)

    market = relationship("Market")

    __table_args__ = (
        Index("ix_recommendations_created", created_at.desc()),
    )
