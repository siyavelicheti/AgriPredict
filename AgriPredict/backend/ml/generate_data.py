"""Deterministic Synthetic Agricultural Data Generator for AgriPredict AI.

Generates reproducible agricultural data for 10 crops, 20 markets across 5 states,
covering historical prices, weather, demand, soil, cultivation costs, and yields.
All data is synthetic for demonstration purposes only.
"""

from pathlib import Path as _Path
DATA_PATH = str(_Path(__file__).resolve().parents[1] / "data")
import argparse
import json
import math
import os
from datetime import date, datetime, timedelta, timezone
import numpy as np
import pandas as pd


# 10 Crops definition with agronomic metadata
CROPS = [
    {
        "id": 1,
        "slug": "rice",
        "name": "Rice (Paddy)",
        "seasons": ["Kharif"],
        "duration_days": 120,
        "base_price": 2350.0,
        "volatility": 0.08,
        "avg_yield": 24.5,
        "base_cost": 28000.0,
        "soil_preferences": {"preferred_soils": ["Clay", "Clay Loam", "Alluvial"], "optimal_ph": [5.5, 7.0]},
        "weather_preferences": {"temp_range_c": [22.0, 35.0], "min_rainfall_mm": 150.0}
    },
    {
        "id": 2,
        "slug": "wheat",
        "name": "Wheat",
        "seasons": ["Rabi"],
        "duration_days": 135,
        "base_price": 2600.0,
        "volatility": 0.07,
        "avg_yield": 22.0,
        "base_cost": 24000.0,
        "soil_preferences": {"preferred_soils": ["Alluvial", "Clay Loam", "Loam"], "optimal_ph": [6.0, 7.5]},
        "weather_preferences": {"temp_range_c": [15.0, 26.0], "min_rainfall_mm": 50.0}
    },
    {
        "id": 3,
        "slug": "maize",
        "name": "Maize (Corn)",
        "seasons": ["Kharif", "Rabi"],
        "duration_days": 105,
        "base_price": 2200.0,
        "volatility": 0.09,
        "avg_yield": 26.0,
        "base_cost": 22000.0,
        "soil_preferences": {"preferred_soils": ["Sandy Loam", "Alluvial", "Red Loam"], "optimal_ph": [5.8, 7.2]},
        "weather_preferences": {"temp_range_c": [20.0, 32.0], "min_rainfall_mm": 80.0}
    },
    {
        "id": 4,
        "slug": "cotton",
        "name": "Cotton",
        "seasons": ["Kharif"],
        "duration_days": 165,
        "base_price": 7200.0,
        "volatility": 0.12,
        "avg_yield": 12.0,
        "base_cost": 36000.0,
        "soil_preferences": {"preferred_soils": ["Black", "Alluvial", "Deep Loam"], "optimal_ph": [6.0, 8.0]},
        "weather_preferences": {"temp_range_c": [24.0, 36.0], "min_rainfall_mm": 70.0}
    },
    {
        "id": 5,
        "slug": "tomato",
        "name": "Tomato",
        "seasons": ["Kharif", "Rabi", "Zaid"],
        "duration_days": 90,
        "base_price": 3100.0,
        "volatility": 0.22,
        "avg_yield": 65.0,
        "base_cost": 48000.0,
        "soil_preferences": {"preferred_soils": ["Red Loam", "Sandy Loam", "Alluvial"], "optimal_ph": [6.0, 7.0]},
        "weather_preferences": {"temp_range_c": [18.0, 30.0], "min_rainfall_mm": 60.0}
    },
    {
        "id": 6,
        "slug": "onion",
        "name": "Onion",
        "seasons": ["Kharif", "Rabi"],
        "duration_days": 110,
        "base_price": 2800.0,
        "volatility": 0.20,
        "avg_yield": 55.0,
        "base_cost": 42000.0,
        "soil_preferences": {"preferred_soils": ["Alluvial", "Red Loam", "Clay Loam"], "optimal_ph": [6.0, 7.5]},
        "weather_preferences": {"temp_range_c": [16.0, 28.0], "min_rainfall_mm": 50.0}
    },
    {
        "id": 7,
        "slug": "potato",
        "name": "Potato",
        "seasons": ["Rabi"],
        "duration_days": 100,
        "base_price": 1850.0,
        "volatility": 0.14,
        "avg_yield": 75.0,
        "base_cost": 38000.0,
        "soil_preferences": {"preferred_soils": ["Sandy Loam", "Alluvial", "Loam"], "optimal_ph": [5.2, 6.8]},
        "weather_preferences": {"temp_range_c": [14.0, 24.0], "min_rainfall_mm": 40.0}
    },
    {
        "id": 8,
        "slug": "soybean",
        "name": "Soybean",
        "seasons": ["Kharif"],
        "duration_days": 95,
        "base_price": 4500.0,
        "volatility": 0.10,
        "avg_yield": 14.5,
        "base_cost": 21000.0,
        "soil_preferences": {"preferred_soils": ["Black", "Clay Loam", "Alluvial"], "optimal_ph": [6.0, 7.5]},
        "weather_preferences": {"temp_range_c": [22.0, 32.0], "min_rainfall_mm": 90.0}
    },
    {
        "id": 9,
        "slug": "groundnut",
        "name": "Groundnut (Peanut)",
        "seasons": ["Kharif", "Rabi"],
        "duration_days": 115,
        "base_price": 6300.0,
        "volatility": 0.11,
        "avg_yield": 15.0,
        "base_cost": 27000.0,
        "soil_preferences": {"preferred_soils": ["Sandy Loam", "Red Sandy", "Alluvial"], "optimal_ph": [6.0, 7.2]},
        "weather_preferences": {"temp_range_c": [22.0, 34.0], "min_rainfall_mm": 60.0}
    },
    {
        "id": 10,
        "slug": "sugarcane",
        "name": "Sugarcane",
        "seasons": ["Kharif", "Rabi"],
        "duration_days": 330,
        "base_price": 350.0,  # Price per quintal (cane weight)
        "volatility": 0.05,
        "avg_yield": 380.0,
        "base_cost": 55000.0,
        "soil_preferences": {"preferred_soils": ["Deep Alluvial", "Black", "Clay Loam"], "optimal_ph": [6.5, 7.8]},
        "weather_preferences": {"temp_range_c": [25.0, 38.0], "min_rainfall_mm": 180.0}
    }
]

# 5 States, 4 Markets per State (20 Simulated Markets total)
MARKETS = [
    # Gujarat
    {"id": 1, "slug": "ahmedabad", "name": "Ahmedabad APMC", "state": "Gujarat", "district": "Ahmedabad", "latitude": 23.0225, "longitude": 72.5714, "price_mult": 1.04, "soil_type": "Sandy Loam", "ph": 7.4},
    {"id": 2, "slug": "surat", "name": "Surat APMC", "state": "Gujarat", "district": "Surat", "latitude": 21.1702, "longitude": 72.8311, "price_mult": 1.06, "soil_type": "Clay Loam", "ph": 7.2},
    {"id": 3, "slug": "rajkot", "name": "Rajkot APMC", "state": "Gujarat", "district": "Rajkot", "latitude": 22.3039, "longitude": 70.8022, "price_mult": 0.98, "soil_type": "Black", "ph": 7.6},
    {"id": 4, "slug": "vadodara", "name": "Vadodara APMC", "state": "Gujarat", "district": "Vadodara", "latitude": 22.3072, "longitude": 73.1812, "price_mult": 1.01, "soil_type": "Alluvial", "ph": 7.3},

    # Andhra Pradesh
    {"id": 5, "slug": "guntur", "name": "Guntur APMC", "state": "Andhra Pradesh", "district": "Guntur", "latitude": 16.3067, "longitude": 80.4365, "price_mult": 1.03, "soil_type": "Black", "ph": 7.5},
    {"id": 6, "slug": "vijayawada", "name": "Vijayawada APMC", "state": "Andhra Pradesh", "district": "NTR", "latitude": 16.5062, "longitude": 80.6480, "price_mult": 1.02, "soil_type": "Alluvial", "ph": 7.1},
    {"id": 7, "slug": "kurnool", "name": "Kurnool APMC", "state": "Andhra Pradesh", "district": "Kurnool", "latitude": 15.8281, "longitude": 78.0373, "price_mult": 0.97, "soil_type": "Red Loam", "ph": 6.8},
    {"id": 8, "slug": "visakhapatnam", "name": "Visakhapatnam APMC", "state": "Andhra Pradesh", "district": "Visakhapatnam", "latitude": 17.6868, "longitude": 83.2185, "price_mult": 1.05, "soil_type": "Red Sandy", "ph": 6.5},

    # Maharashtra
    {"id": 9, "slug": "pune", "name": "Pune Gultekdi APMC", "state": "Maharashtra", "district": "Pune", "latitude": 18.5204, "longitude": 73.8567, "price_mult": 1.07, "soil_type": "Black", "ph": 7.2},
    {"id": 10, "slug": "nashik", "name": "Nashik APMC", "state": "Maharashtra", "district": "Nashik", "latitude": 19.9975, "longitude": 73.7898, "price_mult": 1.01, "soil_type": "Red Loam", "ph": 6.9},
    {"id": 11, "slug": "nagpur", "name": "Nagpur APMC", "state": "Maharashtra", "district": "Nagpur", "latitude": 21.1458, "longitude": 79.0882, "price_mult": 0.99, "soil_type": "Black", "ph": 7.4},
    {"id": 12, "slug": "aurangabad", "name": "Chhatrapati Sambhajinagar APMC", "state": "Maharashtra", "district": "Aurangabad", "latitude": 19.8762, "longitude": 75.3433, "price_mult": 0.98, "soil_type": "Clay Loam", "ph": 7.5},

    # Punjab
    {"id": 13, "slug": "ludhiana", "name": "Ludhiana APMC", "state": "Punjab", "district": "Ludhiana", "latitude": 30.9010, "longitude": 75.8573, "price_mult": 1.02, "soil_type": "Alluvial", "ph": 7.3},
    {"id": 14, "slug": "amritsar", "name": "Amritsar APMC", "state": "Punjab", "district": "Amritsar", "latitude": 31.6340, "longitude": 74.8723, "price_mult": 1.00, "soil_type": "Alluvial", "ph": 7.5},
    {"id": 15, "slug": "jalandhar", "name": "Jalandhar APMC", "state": "Punjab", "district": "Jalandhar", "latitude": 31.3260, "longitude": 75.5762, "price_mult": 1.01, "soil_type": "Loam", "ph": 7.2},
    {"id": 16, "slug": "patiala", "name": "Patiala APMC", "state": "Punjab", "district": "Patiala", "latitude": 30.3398, "longitude": 76.3869, "price_mult": 0.98, "soil_type": "Alluvial", "ph": 7.4},

    # Uttar Pradesh
    {"id": 17, "slug": "lucknow", "name": "Lucknow APMC", "state": "Uttar Pradesh", "district": "Lucknow", "latitude": 26.8467, "longitude": 80.9462, "price_mult": 1.01, "soil_type": "Alluvial", "ph": 7.1},
    {"id": 18, "slug": "varanasi", "name": "Varanasi APMC", "state": "Uttar Pradesh", "district": "Varanasi", "latitude": 25.3176, "longitude": 82.9739, "price_mult": 0.99, "soil_type": "Clay Loam", "ph": 7.0},
    {"id": 19, "slug": "agra", "name": "Agra APMC", "state": "Uttar Pradesh", "district": "Agra", "latitude": 27.1767, "longitude": 78.0081, "price_mult": 1.00, "soil_type": "Sandy Loam", "ph": 7.6},
    {"id": 20, "slug": "kanpur", "name": "Kanpur APMC", "state": "Uttar Pradesh", "district": "Kanpur", "latitude": 26.4499, "longitude": 80.3319, "price_mult": 0.99, "soil_type": "Alluvial", "ph": 7.2},
]


def generate_synthetic_data(seed: int = 42, profile: str = "demo", as_of_date_str: str = "2026-11-20", data_dir: str = DATA_PATH):
    """Generates all synthetic CSV and JSON files deterministically."""
    np.random.seed(seed)
    os.makedirs(data_dir, exist_ok=True)

    as_of_date = datetime.strptime(as_of_date_str, "%Y-%m-%d").date()
    # Demo profile: 730 days (2 years) to ensure 15% val/test windows (>100 days) exceed 90-day horizon; Full: 1095 days (3 years)
    days_history = 730 if profile == "demo" else 1095
    start_date = as_of_date - timedelta(days=days_history - 1)

    print(f"Generating synthetic dataset: profile={profile}, seed={seed}, dates={start_date} to {as_of_date} ({days_history} days)")

    # 1. crops.json
    crops_clean = []
    for c in CROPS:
        crops_clean.append({
            "id": c["id"],
            "slug": c["slug"],
            "name": c["name"],
            "seasons": c["seasons"],
            "duration_days": c["duration_days"],
            "soil_preferences": c["soil_preferences"],
            "weather_preferences": c["weather_preferences"]
        })

    with open(os.path.join(data_dir, "crops.json"), "w", encoding="utf-8") as f:
        json.dump(crops_clean, f, indent=2)

    # 2. markets.json & soil_data.json
    markets_clean = []
    soil_records = []
    for m in MARKETS:
        markets_clean.append({
            "id": m["id"],
            "slug": m["slug"],
            "name": m["name"],
            "state": m["state"],
            "district": m["district"],
            "latitude": m["latitude"],
            "longitude": m["longitude"],
            "is_synthetic": True
        })
        soil_records.append({
            "market_id": m["id"],
            "soil_type": m["soil_type"],
            "ph": m["ph"],
            "suitability_metadata": {
                "organic_carbon_pct": round(np.random.uniform(0.4, 0.85), 2),
                "nitrogen_status": np.random.choice(["Low", "Medium", "High"]),
                "drainage": np.random.choice(["Well Drained", "Moderately Drained"])
            }
        })

    with open(os.path.join(data_dir, "markets.json"), "w", encoding="utf-8") as f:
        json.dump(markets_clean, f, indent=2)

    with open(os.path.join(data_dir, "soil_data.json"), "w", encoding="utf-8") as f:
        json.dump(soil_records, f, indent=2)

    # 3. Weather Series
    dates_list = [start_date + timedelta(days=i) for i in range(days_history)]
    weather_records = []

    for m in MARKETS:
        lat = m["latitude"]
        for d in dates_list:
            day_of_year = d.timetuple().tm_yday
            # Seasonal temperature: peak in May/June (day ~140-160), low in Jan (day ~15)
            base_temp = 25.0 + 8.0 * math.sin(2 * math.pi * (day_of_year - 105) / 365) + (25.0 - lat) * 0.4
            temp_noise = np.random.normal(0, 1.8)
            temperature_c = round(float(np.clip(base_temp + temp_noise, 8.0, 44.0)), 1)

            # Monsoon rainfall: peak between June and September (days 160 to 270)
            if 160 <= day_of_year <= 270:
                rain_prob = 0.55
                rain_mean = 18.0
                humidity_base = 78.0
            else:
                rain_prob = 0.08
                rain_mean = 3.0
                humidity_base = 45.0

            if np.random.random() < rain_prob:
                rainfall_mm = round(float(np.random.exponential(rain_mean)), 1)
            else:
                rainfall_mm = 0.0

            humidity_noise = np.random.normal(0, 5.0)
            humidity_pct = round(float(np.clip(humidity_base + (rainfall_mm > 0) * 15.0 + humidity_noise, 15.0, 98.0)), 1)

            weather_records.append({
                "market_id": m["id"],
                "observation_date": str(d),
                "temperature_c": temperature_c,
                "rainfall_mm": rainfall_mm,
                "humidity_pct": humidity_pct
            })

    with open(os.path.join(data_dir, "weather.json"), "w", encoding="utf-8") as f:
        json.dump(weather_records, f, indent=2)

    # 4. Market Demand & Supply
    demand_records = []
    for c in CROPS:
        crop_id = c["id"]
        for m in MARKETS:
            m_id = m["id"]
            # Periodic demand pattern
            for d in dates_list:
                day_of_year = d.timetuple().tm_yday
                # Festival surge in Oct/Nov (days 280-320)
                festive_boost = 12.0 if 280 <= day_of_year <= 320 else 0.0
                base_demand = 55.0 + 10.0 * math.sin(2 * math.pi * day_of_year / 365) + festive_boost
                demand_val = round(float(np.clip(base_demand + np.random.normal(0, 5.0), 10.0, 95.0)), 1)

                # Supply lags demand and surges around harvest
                supply_val = round(float(np.clip(50.0 + 12.0 * math.cos(2 * math.pi * day_of_year / 365) + np.random.normal(0, 6.0), 10.0, 95.0)), 1)

                demand_records.append({
                    "crop_id": crop_id,
                    "market_id": m_id,
                    "observation_date": str(d),
                    "demand_index": demand_val,
                    "supply_index": supply_val
                })

    with open(os.path.join(data_dir, "market_demand.json"), "w", encoding="utf-8") as f:
        json.dump(demand_records, f, indent=2)

    # 5. Historical Prices CSV
    price_rows = []
    for c in CROPS:
        crop_id = c["id"]
        base_p = c["base_price"]
        volatility = c["volatility"]

        for m in MARKETS:
            m_id = m["id"]
            m_mult = m["price_mult"]
            effective_base = base_p * m_mult

            # Continuous random walk with mean-reversion
            current_p = effective_base
            for d in dates_list:
                day_of_year = d.timetuple().tm_yday
                # Seasonality: higher prices off-season, lower near harvest
                season_factor = 1.0 + 0.12 * math.sin(2 * math.pi * (day_of_year - 60) / 365)
                # Mean reversion
                mean_p = effective_base * season_factor
                shock = np.random.normal(0, volatility * effective_base * 0.15)
                current_p = 0.85 * current_p + 0.15 * mean_p + shock

                modal_p = max(50.0, round(float(current_p), 2))
                spread = modal_p * np.random.uniform(0.03, 0.08)
                min_p = round(max(10.0, modal_p - spread * 0.5), 2)
                max_p = round(modal_p + spread * 0.5, 2)

                price_rows.append({
                    "crop_id": crop_id,
                    "market_id": m_id,
                    "price_date": str(d),
                    "min_price": min_p,
                    "max_price": max_p,
                    "modal_price": modal_p
                })

    prices_df = pd.DataFrame(price_rows)
    prices_csv_path = os.path.join(data_dir, "historical_prices.csv")
    prices_df.to_csv(prices_csv_path, index=False)

    # 6. Cultivation Costs JSON
    # Seasons: Kharif, Rabi, Zaid for years spanning dataset
    years = sorted(list(set(d.year for d in dates_list)))
    costs_records = []
    yield_records = []

    for y in years:
        for c in CROPS:
            crop_id = c["id"]
            base_c = c["base_cost"]
            avg_y = c["avg_yield"]

            for m in MARKETS:
                m_id = m["id"]
                for season in c["seasons"]:
                    # Cost components
                    seeds = round(base_c * 0.18 * np.random.uniform(0.95, 1.05), 2)
                    fertilizer = round(base_c * 0.28 * np.random.uniform(0.92, 1.08), 2)
                    labor = round(base_c * 0.35 * np.random.uniform(0.94, 1.06), 2)
                    irrigation = round(base_c * 0.12 * np.random.uniform(0.90, 1.10), 2)
                    other = round(base_c * 0.07 * np.random.uniform(0.90, 1.10), 2)

                    costs_records.append({
                        "crop_id": crop_id,
                        "market_id": m_id,
                        "season": season,
                        "year": y,
                        "seeds": seeds,
                        "fertilizer": fertilizer,
                        "labor": labor,
                        "irrigation": irrigation,
                        "other": other
                    })

                    # Yield per acre
                    yield_val = round(float(avg_y * np.random.uniform(0.88, 1.15)), 2)
                    yield_records.append({
                        "crop_id": crop_id,
                        "market_id": m_id,
                        "season": season,
                        "year": y,
                        "yield_quintals_per_acre": yield_val
                    })

    with open(os.path.join(data_dir, "cultivation_costs.json"), "w", encoding="utf-8") as f:
        json.dump(costs_records, f, indent=2)

    with open(os.path.join(data_dir, "crop_yield.json"), "w", encoding="utf-8") as f:
        json.dump(yield_records, f, indent=2)

    # 7. Dataset Manifest
    manifest = {
        "dataset_name": "AgriPredict Synthetic Agricultural Dataset",
        "data_mode": "synthetic",
        "generator_version": "1.0.0",
        "random_seed": seed,
        "profile": profile,
        "as_of_date": str(as_of_date),
        "start_date": str(start_date),
        "days_history": days_history,
        "num_crops": len(crops_clean),
        "num_markets": len(markets_clean),
        "record_counts": {
            "crops": len(crops_clean),
            "markets": len(markets_clean),
            "soil_records": len(soil_records),
            "weather_records": len(weather_records),
            "demand_records": len(demand_records),
            "historical_price_rows": len(prices_df),
            "cultivation_costs_records": len(costs_records),
            "crop_yield_records": len(yield_records)
        },
        "units": {
            "price": "INR per quintal (100 kg)",
            "temperature": "Celsius",
            "rainfall": "mm",
            "humidity": "percentage (0-100)",
            "demand_supply_index": "normalized 0-100",
            "costs": "INR per acre",
            "yield": "quintals per acre"
        },
        "disclaimer": "All figures are synthetic demonstration benchmarks for PS-9 algorithmic prototyping.",
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    with open(os.path.join(data_dir, "dataset_manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    print(f"Data generation complete! Summary of generated files in '{data_dir}':")
    for k, v in manifest["record_counts"].items():
        print(f"  - {k}: {v:,} rows")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Deterministic Synthetic Agricultural Data Generator")
    parser.add_argument("--seed", type=int, default=42, help="Deterministic random seed (default: 42)")
    parser.add_argument("--profile", type=str, choices=["demo", "full"], default="demo", help="Dataset profile: demo (1 yr) or full (3 yrs)")
    parser.add_argument("--as-of-date", type=str, default="2026-11-20", help="Cutoff date in YYYY-MM-DD (default: 2026-11-20)")
    parser.add_argument("--data-dir", type=str, default=DATA_PATH, help="Output directory for CSV/JSON files")
    args = parser.parse_args()

    generate_synthetic_data(
        seed=args.seed,
        profile=args.profile,
        as_of_date_str=args.as_of_date,
        data_dir=args.data_dir
    )
