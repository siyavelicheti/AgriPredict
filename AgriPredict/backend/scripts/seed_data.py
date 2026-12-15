"""Canonical Idempotent PostgreSQL Seed Script for AgriPredict AI.

Loads deterministic synthetic datasets from backend/data into PostgreSQL with
transactional integrity and conflict handling. Safe to execute multiple times.
"""

from pathlib import Path as _Path
DATA_PATH = str(_Path(__file__).resolve().parents[1] / "data")
import json
import os
import sys
from datetime import datetime
import pandas as pd
from sqlalchemy import text
from sqlalchemy.dialects.postgresql import insert

# Add backend directory to sys.path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database.session import SessionLocal, engine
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


def seed_database(data_dir: str = DATA_PATH):
    print(f"Starting idempotent database seed from '{data_dir}'...")

    manifest_path = os.path.join(data_dir, "dataset_manifest.json")
    if not os.path.exists(manifest_path):
        raise FileNotFoundError(f"Dataset manifest not found at {manifest_path}. Run generate_data first.")

    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)
    print(f"Manifest loaded: {manifest['dataset_name']} ({manifest['profile']} profile, {manifest['data_mode']})")

    db = SessionLocal()
    try:
        # 1. Crops
        with open(os.path.join(data_dir, "crops.json"), "r", encoding="utf-8") as f:
            crops_data = json.load(f)

        for item in crops_data:
            stmt = insert(Crop).values(
                id=item["id"],
                slug=item["slug"],
                name=item["name"],
                seasons=item["seasons"],
                duration_days=item["duration_days"],
                soil_preferences=item.get("soil_preferences"),
                weather_preferences=item.get("weather_preferences")
            ).on_conflict_do_update(
                index_elements=["slug"],
                set_={
                    "name": item["name"],
                    "seasons": item["seasons"],
                    "duration_days": item["duration_days"],
                    "soil_preferences": item.get("soil_preferences"),
                    "weather_preferences": item.get("weather_preferences")
                }
            )
            db.execute(stmt)
        db.commit()
        print(f"  [✓] Seeded {len(crops_data)} crops")

        # 2. Markets
        with open(os.path.join(data_dir, "markets.json"), "r", encoding="utf-8") as f:
            markets_data = json.load(f)

        for item in markets_data:
            stmt = insert(Market).values(
                id=item["id"],
                slug=item["slug"],
                name=item["name"],
                state=item["state"],
                district=item["district"],
                latitude=item.get("latitude"),
                longitude=item.get("longitude"),
                is_synthetic=item.get("is_synthetic", True)
            ).on_conflict_do_update(
                index_elements=["slug"],
                set_={
                    "name": item["name"],
                    "state": item["state"],
                    "district": item["district"],
                    "latitude": item.get("latitude"),
                    "longitude": item.get("longitude")
                }
            )
            db.execute(stmt)
        db.commit()
        print(f"  [✓] Seeded {len(markets_data)} markets")

        # 3. Soil Data
        with open(os.path.join(data_dir, "soil_data.json"), "r", encoding="utf-8") as f:
            soil_data = json.load(f)

        for item in soil_data:
            stmt = insert(SoilData).values(
                market_id=item["market_id"],
                soil_type=item["soil_type"],
                ph=item["ph"],
                suitability_metadata=item.get("suitability_metadata")
            ).on_conflict_do_update(
                constraint="uq_soil_market_type",
                set_={
                    "ph": item["ph"],
                    "suitability_metadata": item.get("suitability_metadata")
                }
            )
            db.execute(stmt)
        db.commit()
        print(f"  [✓] Seeded {len(soil_data)} soil records")

        # 4. Weather Data (Batched)
        with open(os.path.join(data_dir, "weather.json"), "r", encoding="utf-8") as f:
            weather_data = json.load(f)

        batch_size = 2000
        for i in range(0, len(weather_data), batch_size):
            batch = weather_data[i:i + batch_size]
            stmt = insert(WeatherData).values(batch).on_conflict_do_update(
                constraint="uq_weather_market_date",
                set_={
                    "temperature_c": insert(WeatherData).excluded.temperature_c,
                    "rainfall_mm": insert(WeatherData).excluded.rainfall_mm,
                    "humidity_pct": insert(WeatherData).excluded.humidity_pct
                }
            )
            db.execute(stmt)
        db.commit()
        print(f"  [✓] Seeded {len(weather_data)} weather records")

        # 5. Market Demand (Batched)
        with open(os.path.join(data_dir, "market_demand.json"), "r", encoding="utf-8") as f:
            demand_data = json.load(f)

        for i in range(0, len(demand_data), batch_size):
            batch = demand_data[i:i + batch_size]
            stmt = insert(MarketDemand).values(batch).on_conflict_do_update(
                constraint="uq_demand_crop_market_date",
                set_={
                    "demand_index": insert(MarketDemand).excluded.demand_index,
                    "supply_index": insert(MarketDemand).excluded.supply_index
                }
            )
            db.execute(stmt)
        db.commit()
        print(f"  [✓] Seeded {len(demand_data)} market demand records")

        # 6. Cultivation Costs
        with open(os.path.join(data_dir, "cultivation_costs.json"), "r", encoding="utf-8") as f:
            costs_data = json.load(f)

        for i in range(0, len(costs_data), batch_size):
            batch = costs_data[i:i + batch_size]
            stmt = insert(CultivationCost).values(batch).on_conflict_do_update(
                constraint="uq_costs_crop_market_season_year",
                set_={
                    "seeds": insert(CultivationCost).excluded.seeds,
                    "fertilizer": insert(CultivationCost).excluded.fertilizer,
                    "labor": insert(CultivationCost).excluded.labor,
                    "irrigation": insert(CultivationCost).excluded.irrigation,
                    "other": insert(CultivationCost).excluded.other
                }
            )
            db.execute(stmt)
        db.commit()
        print(f"  [✓] Seeded {len(costs_data)} cultivation costs records")

        # 7. Crop Yields
        with open(os.path.join(data_dir, "crop_yield.json"), "r", encoding="utf-8") as f:
            yield_data = json.load(f)

        for i in range(0, len(yield_data), batch_size):
            batch = yield_data[i:i + batch_size]
            stmt = insert(CropYield).values(batch).on_conflict_do_update(
                constraint="uq_yield_crop_market_season_year",
                set_={
                    "yield_quintals_per_acre": insert(CropYield).excluded.yield_quintals_per_acre
                }
            )
            db.execute(stmt)
        db.commit()
        print(f"  [✓] Seeded {len(yield_data)} crop yield records")

        # 8. Historical Prices CSV (Batched via Pandas)
        prices_csv = os.path.join(data_dir, "historical_prices.csv")
        prices_df = pd.read_csv(prices_csv)

        price_dicts = prices_df.to_dict(orient="records")
        for i in range(0, len(price_dicts), batch_size):
            batch = price_dicts[i:i + batch_size]
            stmt = insert(HistoricalPrice).values(batch).on_conflict_do_update(
                constraint="uq_historical_prices_crop_market_date",
                set_={
                    "min_price": insert(HistoricalPrice).excluded.min_price,
                    "max_price": insert(HistoricalPrice).excluded.max_price,
                    "modal_price": insert(HistoricalPrice).excluded.modal_price
                }
            )
            db.execute(stmt)
        db.commit()
        print(f"  [✓] Seeded {len(price_dicts)} historical price records")

        # Verification counts from PostgreSQL
        print("\nVerifying database table counts:")
        for model in [Crop, Market, SoilData, WeatherData, MarketDemand, CultivationCost, CropYield, HistoricalPrice]:
            count = db.query(model).count()
            print(f"  - {model.__tablename__}: {count:,} rows")

        print("\nIdempotent database seeding completed successfully!")

    except Exception as e:
        db.rollback()
        print(f"\n[!] Error during database seeding: {e}", file=sys.stderr)
        raise
    finally:
        db.close()


if __name__ == "__main__":
    data_directory = DATA_PATH
    if not os.path.exists(data_directory) and os.path.exists("data"):
        data_directory = "data"
    seed_database(data_directory)
