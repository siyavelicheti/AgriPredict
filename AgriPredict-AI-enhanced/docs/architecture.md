# Architecture & System Design — AgriPredict AI

> Technical specification of AgriPredict AI (PS-9: Smart Crop Selection & Price Forecasting).

---

## 1. System Architecture Overview

AgriPredict AI is organized as a decoupled, CPU-efficient monorepo with three core layers:
1. **Frontend (Presentation):** React 19 SPA running on Vite + Tailwind CSS + shadcn/ui JS mode + Recharts + react-i18next. Communicates via REST JSON with the backend.
2. **Backend (Application & ML Layer):** FastAPI application with SQLAlchemy ORM, Psycopg 3 driver, and Pydantic V2 schemas. Hosts offline-trained Scikit-Learn regression pipelines loaded at startup into application lifespan memory.
3. **Database (Persistence):** Local PostgreSQL with dedicated `agripredict` schema, strict check constraints, foreign keys, and indexes for time-series lookups.

```mermaid
flowchart TD
    subgraph Data & ML Pipeline [Offline / Build Step]
        G[Deterministic Synthetic Generator] -->|CSV & JSON| F[backend/data/]
        F -->|Pandas Lag & Cyclical Features| P[Chronological Partitioning 70/15/15]
        P -->|CPU Grid Search| TR[Scikit-learn Training]
        TR -->|Joblib Serialization| M[backend/saved_models/]
    end

    subgraph Persistence [PostgreSQL agripredict]
        S[backend/scripts/seed_data.py] -->|Idempotent Upserts| DB[(Local PostgreSQL 5432)]
    end

    subgraph Backend [FastAPI Application :8000]
        LF[Lifespan Startup] -->|Pre-loads Models Once| M
        R_Ready[/ready Health Check/] --> DB
        R_Ready --> LF
        
        API_Predict[POST /api/predict] -->|Inference Engine| M
        API_Predict -->|Persist Predictions| DB
        
        API_Rec[POST /api/recommend] -->|5-Factor Heuristic| DB
        API_Rec -->|Expected Price| M
        
        API_Profit[POST /api/profit & /scenarios] --> Calc[Profit & Sensitivity Engine]
        API_Risk[POST /api/risk] --> RiskCalc[CV Volatility Engine]
        API_Reports[GET /api/reports/predictions] --> DB
    end

    subgraph Frontend [React 19 Vite Dashboard :5173]
        UI_Dash[Dashboard & KPIs]
        UI_Forecast[30/60/90-Day Forecast & Bounds]
        UI_Rec[Crop Selection & Factor Breakdown]
        UI_Profit[Profitability & What-If Sliders]
        UI_Markets[Inter-Mandi Comparisons]
        UI_Weather[Weather & Soil Analysis]
        UI_Risk[Price Volatility CV Metrics]
        UI_Perf[Model Performance & Holdout Test Metrics]
    end

    Frontend <-->|Axios REST JSON / CORS| Backend
    Backend <-->|SQLAlchemy Sessions| DB
```

---

## 2. Machine Learning Architecture

### 2.1 Chronological Split & Leakage Prevention
To ensure valid temporal forecasting, data is partitioned strictly chronologically:
- **Training Set (70%):** Earliest observations.
- **Validation Set (15%):** Used for horizon model selection (Random Forest vs Linear Regression vs Seasonal Naive).
- **Test Set (15%):** Strictly holdout data. Never used in fitting or threshold tuning.
- **Leakage Boundary:** Forecast target $y_{t+h}$ is computed using only features available at $t \le T_{\text{cutoff}}$. Future weather or demand is never used as observed historical features during training.

### 2.2 Feature Engineering Pipeline
- **Lags:** $t-1$, $t-7$, $t-14$, $t-30$ daily modal prices.
- **Rolling Window Statistics:** 7-day and 30-day shifted rolling mean and rolling standard deviation.
- **Calendar Encodings:** $\sin(2\pi \cdot \text{day}/365)$ and $\cos(2\pi \cdot \text{day}/365)$ for smooth cyclical seasonality, plus month index.
- **Exogenous Variables:** Current temperature (°C), rainfall (mm), humidity (%), demand index (0–100), and supply index (0–100).
- **Categorical Encodings:** One-hot encoded crop and market identifiers in a strict scikit-learn `ColumnTransformer`.

### 2.3 Model Selection & Horizon Models
Direct multi-horizon forecasting trains dedicated models for $h \in \{30, 60, 90\}$ days:
- **RandomForestRegressor:** 60 estimators, `max_depth=12`, `min_samples_leaf=4`, CPU parallelized (`n_jobs=2`).
- **LinearRegression:** Ridge/OLS comparison.
- **Seasonal Naive Baseline:** Last-observed value / same-season previous year benchmark.

### 2.4 Empirical Residual Uncertainty Intervals
Uncertainty bounds $[\hat{y}_{\text{lower}}, \hat{y}_{\text{upper}}]$ are derived from the 10th and 90th empirical percentiles of the validation residuals per horizon:
$$\hat{y}_{\text{lower}} = \max(0, \hat{y} + q_{0.10}), \quad \hat{y}_{\text{upper}} = \hat{y} + q_{0.90}$$
Measured empirical coverage on holdout synthetic data is ~80%.

---

## 3. Crop Recommendation Scoring Engine

Crop suitability is ranked using a 5-factor normalized scoring formula:
$$S = 0.35 \cdot S_{\text{profit}} + 0.20 \cdot S_{\text{demand}} + 0.15 \cdot S_{\text{weather}} + 0.15 \cdot S_{\text{soil}} + 0.15 \cdot S_{\text{stability}}$$

| Factor | Weight | Evaluation Method |
|---|---|---|
| **Profitability** | 35% | Projected net profit per acre relative to regional crop maximum. |
| **Demand** | 20% | Normalized current mandi market demand index (0–100). |
| **Weather Suitability** | 15% | Compatibility of seasonal temperature and rainfall with crop agronomic range. |
| **Soil Suitability** | 15% | Compatibility with soil classification (e.g. Alluvial, Black) and pH tolerance. |
| **Price Stability** | 15% | Inverse historical price volatility: $100 - \min(100, 2 \times \text{CV}\%)$. |

---

## 4. Database Schema Design

The PostgreSQL database `agripredict` contains 10 relational tables:
1. `crops`: Crop agronomic profiles, seasonal durations, soil/weather ranges.
2. `markets`: State, district, mandi names, synthetic flags.
3. `historical_prices`: Daily min, max, modal prices with `UNIQUE(crop_id, market_id, price_date)`.
4. `weather_data`: Daily temperature, rainfall, humidity with `UNIQUE(market_id, observation_date)`.
5. `market_demand`: Daily demand and supply indices (0–100).
6. `soil_data`: Regional soil classifications and pH levels.
7. `cultivation_costs`: Per-acre seed, fertilizer, labor, irrigation, and other costs.
8. `crop_yields`: Per-acre yields in quintals.
9. `predictions`: Persisted inference audit records with snapshot inputs and horizon bounds.
10. `recommendations`: Persisted ranking snapshots with full factor score breakdowns.

---

## 5. Security & Transparency Principles

1. **Synthetic Data Disclaimer:** Every API payload, UI view, CSV report, and chart carries an explicit **Synthetic Demonstration Data** label.
2. **No Committed Credentials:** All secrets are externalized in `.env` and kept in `.gitignore`. `.env.example` provides non-sensitive defaults.
3. **Formula Injection Safety:** CSV export endpoints sanitize fields beginning with `=`, `+`, `-`, or `@` to prevent spreadsheet formula injection.
4. **Parameterized SQL:** All queries use SQLAlchemy ORM parameter binding; no raw string interpolation.
5. **CORS Hardening:** FastAPI explicitly restricts origins to configured frontend domains.
