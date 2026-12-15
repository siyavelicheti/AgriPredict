# AgriPredict AI — Data Dictionary

This document specifies the data models, column constraints, units, and relationships for AgriPredict AI. All records are deterministic synthetic data created for PS-9 prototyping.

---

## 1. Relational Entities

### 1.1 `crops`
Reference table for 10 simulated agricultural crops.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY | Unique identifier |
| `slug` | VARCHAR(50) | UNIQUE, NOT NULL | Standard slug (e.g. `rice`, `wheat`) |
| `name` | VARCHAR(100) | NOT NULL | Display name |
| `seasons` | JSONB | NOT NULL | Seasons grown (Kharif, Rabi, Zaid) |
| `duration_days` | INTEGER | NOT NULL, > 0 | Growth duration from sowing to harvest |
| `soil_preferences` | JSONB | NULLABLE | Preferred soil types and pH ranges |
| `weather_preferences`| JSONB | NULLABLE | Optimal temperature range and rainfall threshold |

### 1.2 `markets`
Simulated APMC mandis across 5 representative agricultural states.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY | Unique identifier |
| `slug` | VARCHAR(50) | UNIQUE, NOT NULL | Market code slug |
| `name` | VARCHAR(100) | NOT NULL | Mandi name (e.g. `Guntur APMC`) |
| `state` | VARCHAR(100) | NOT NULL | State (Gujarat, AP, Maharashtra, Punjab, UP) |
| `district` | VARCHAR(100) | NOT NULL | District name |
| `latitude` | FLOAT | NULLABLE | Mandi latitude coordinate |
| `longitude` | FLOAT | NULLABLE | Mandi longitude coordinate |
| `is_synthetic` | BOOLEAN | NOT NULL, DEFAULT true | Provenance marker |

### 1.3 `historical_prices`
Daily time-series market price observations.

| Column | Type | Constraints | Units / Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY | Unique identifier |
| `crop_id` | INTEGER | FK -> crops.id | Crop reference |
| `market_id` | INTEGER | FK -> markets.id | Mandi market reference |
| `price_date` | DATE | NOT NULL | Observation date |
| `min_price` | NUMERIC(10,2) | NOT NULL, >= 0 | Minimum daily price (INR / quintal) |
| `max_price` | NUMERIC(10,2) | NOT NULL | Maximum daily price (INR / quintal) |
| `modal_price`| NUMERIC(10,2) | NOT NULL | Most common daily trade price (INR / quintal) |

*Constraints:* `min_price <= modal_price <= max_price`. UNIQUE (`crop_id`, `market_id`, `price_date`).

### 1.4 `weather_data`
Simulated agrometeorological observations per market.

| Column | Type | Constraints | Units / Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY | Unique identifier |
| `market_id` | INTEGER | FK -> markets.id | Mandi reference |
| `observation_date` | DATE | NOT NULL | Observation date |
| `temperature_c` | FLOAT | NOT NULL | Daily average temperature in Celsius |
| `rainfall_mm` | FLOAT | NOT NULL, >= 0 | Daily cumulative precipitation in mm |
| `humidity_pct` | FLOAT | NOT NULL, 0–100 | Relative humidity percentage |

### 1.5 `market_demand`
Simulated market supply and demand indices.

| Column | Type | Constraints | Units / Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY | Unique identifier |
| `crop_id` | INTEGER | FK -> crops.id | Crop reference |
| `market_id` | INTEGER | FK -> markets.id | Mandi reference |
| `observation_date` | DATE | NOT NULL | Observation date |
| `demand_index` | FLOAT | NOT NULL, 0–100 | Normalized market demand index |
| `supply_index` | FLOAT | NOT NULL, 0–100 | Normalized market arrival/supply index |

### 1.6 `soil_data`
Soil classification and baseline pH per market region.

| Column | Type | Constraints | Units / Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY | Unique identifier |
| `market_id` | INTEGER | FK -> markets.id | Mandi reference |
| `soil_type` | VARCHAR(100) | NOT NULL | Soil texture (Alluvial, Black, Red Loam, etc.) |
| `ph` | FLOAT | NOT NULL, 0–14 | Soil acidity/alkalinity scale |
| `suitability_metadata` | JSONB | NULLABLE | Nitrogen, drainage, and carbon metrics |

### 1.7 `cultivation_costs`
Breakdown of cultivation expenses per acre.

| Column | Type | Constraints | Units / Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY | Unique identifier |
| `crop_id` | INTEGER | FK -> crops.id | Crop reference |
| `market_id` | INTEGER | FK -> markets.id | Mandi reference |
| `season` | VARCHAR(50) | NOT NULL | Kharif, Rabi, or Zaid |
| `year` | INTEGER | NOT NULL | Crop year |
| `seeds` | NUMERIC(10,2) | NOT NULL, >= 0 | Seed cost (INR / acre) |
| `fertilizer` | NUMERIC(10,2) | NOT NULL, >= 0 | Fertilizer & nutrients (INR / acre) |
| `labor` | NUMERIC(10,2) | NOT NULL, >= 0 | Sowing, weeding & harvest labor (INR / acre) |
| `irrigation` | NUMERIC(10,2) | NOT NULL, >= 0 | Water & power expense (INR / acre) |
| `other` | NUMERIC(10,2) | NOT NULL, >= 0 | Machinery, transport, post-harvest (INR / acre) |

### 1.8 `crop_yields`
Crop productivity per acre.

| Column | Type | Constraints | Units / Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY | Unique identifier |
| `crop_id` | INTEGER | FK -> crops.id | Crop reference |
| `market_id` | INTEGER | FK -> markets.id | Mandi reference |
| `season` | VARCHAR(50) | NOT NULL | Kharif, Rabi, or Zaid |
| `year` | INTEGER | NOT NULL | Crop year |
| `yield_quintals_per_acre` | FLOAT | NOT NULL, > 0 | Output in quintals (100 kg) per acre |

### 1.9 `predictions`
Persisted forecast target points and uncertainty bounds.

| Column | Type | Constraints | Units / Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY | Unique identifier |
| `crop_id` | INTEGER | FK -> crops.id | Target crop |
| `market_id` | INTEGER | FK -> markets.id | Target market |
| `as_of_date` | DATE | NOT NULL | Forecast cutoff date |
| `horizon_days` | INTEGER | NOT NULL (30/60/90) | Horizon step |
| `target_date` | DATE | NOT NULL | Predicted harvest calendar date |
| `predicted_price`| NUMERIC(10,2) | NOT NULL | Point forecast in INR/quintal |
| `lower_price` | NUMERIC(10,2) | NULLABLE | 10th percentile empirical interval |
| `upper_price` | NUMERIC(10,2) | NULLABLE | 90th percentile empirical interval |
| `model_version` | VARCHAR(50) | NOT NULL | ML pipeline version ID |
| `input_snapshot` | JSONB | NULLABLE | Input features snapshot |
| `created_at` | TIMESTAMPTZ | NOT NULL | Timestamp of prediction |

### 1.10 `recommendations`
Persisted crop ranking results.

| Column | Type | Constraints | Units / Description |
|---|---|---|---|
| `id` | INTEGER | PRIMARY KEY | Unique identifier |
| `market_id` | INTEGER | FK -> markets.id | Mandi reference |
| `input_snapshot` | JSONB | NOT NULL | Sowing conditions snapshot (acres, season, soil) |
| `ranked_results` | JSONB | NOT NULL | Array of scored candidate crops |
| `model_version` | VARCHAR(50) | NOT NULL | Recommendation logic version |
| `created_at` | TIMESTAMPTZ | NOT NULL | Timestamp |
