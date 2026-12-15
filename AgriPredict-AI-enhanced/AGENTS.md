# AGENT.md — AgriPredict AI

> Master implementation specification for Codex and other coding agents. This is a planned project, not a claim that any feature has already been implemented or validated. Follow all eight phases sequentially. All agricultural data and forecasts are synthetic demonstration results, not advice for real farming decisions.

## 1. Project identity and objective

- **Name:** AgriPredict AI — Smart Crop Selection & Price Forecasting
- **Problem statement:** PS-9 — Intelligent Crop Price Prediction and Forecasting for Crop Selection.
- **Goal:** Build an end-to-end agricultural decision-support prototype that forecasts crop prices around harvest time, ranks suitable crops, estimates profit and compares simulated markets using historical prices, seasonality, weather, soil, demand, yield and cultivation expenses.
- **Audience:** Farmers, agricultural decision-makers and hackathon judges.
- **Core deliverable:** A locally runnable full-stack web application with an actual lightweight CPU-trained regression model, local PostgreSQL and a responsive dashboard. Public deployment is optional, subject to available hosting.
- **Non-goals:** Production agricultural advice, real-world accuracy claims, real-time market or weather feeds, paid APIs, GPU training, cloud database dependency for local use.

## 2. Non-negotiable agent instructions

1. Use JavaScript/JSX, not TypeScript/TSX. Python is used for the backend and ML. Do not introduce Express.js, Supabase, SQLite, MongoDB, TensorFlow, PyTorch, Kubernetes or required Docker infrastructure.
2. Use existing local PostgreSQL. Never hardcode credentials or commit `.env`. Do not delete existing databases or user data; create a dedicated `agripredict` database. Ask before destructive operations.
3. Use deterministic synthetic CSV/JSON data and label it clearly everywhere, including charts, API metadata, exports and presentation. No real-time external APIs, paid keys or external dataset requirements. Internet may be required to install dependencies or deploy, not to run the prepared local demo.
4. Implement real CPU-based machine learning, not hardcoded forecasts, random predictions on each request, fabricated metrics or fake success responses. Mock inputs are acceptable; predictions must come from trained models or an explicitly labeled baseline. If artifacts are missing, return actionable errors.
5. Work one phase at a time; inspect the repository before modifying it, preserve functioning code, use small changes and run tests. Do not mark a phase complete until its checks pass. Report changed files, commands, actual test results, remaining issues and next steps.
6. Keep dependencies minimal. Pin compatible versions after verifying installation; use package lock and Python requirements. Do not silently switch the agreed stack. Prefer simple, readable code and modular separation over overengineering.
7. No authentication required for core demo. If added later, use secure password hashing, proper authorization and JWT expiry; never store plaintext passwords. Do not expose local database to the public internet.
8. Treat proposed weights, dataset sizes, assumptions and timings as configurable design defaults, not validated agricultural facts. Never imply real-world predictive accuracy from synthetic test metrics.

## 3. Technology stack and rationale

| Layer | Selected technology | Responsibility / rationale |
|---|---|---|
| Frontend | React.js | Reusable interactive components and dashboard state |
| Language | JavaScript ES6+ / JSX | Simpler familiar frontend development, no TypeScript |
| Build | Vite | Dev server, hot reload and optimized production build |
| Styling | Tailwind CSS | Responsive layouts, consistent design tokens and dark mode |
| Components | shadcn/ui (JS configuration) | Accessible customizable cards, dialogs, tables, forms and controls |
| Animation | Framer Motion / Motion for React | Restrained page transitions and loading/hover animations; use one compatible package |
| Icons | Lucide React | Consistent accessible icons |
| Charts | Recharts | Historical and forecast lines, profit comparisons, market and weather charts |
| HTTP | Axios | API client, timeouts, normalized errors |
| Routing | React Router DOM | Page navigation and deep links |
| State | React hooks + Context API | Shared filters, preferences, language and theme |
| Languages | i18next + react-i18next | English, Hindi, Telugu and Gujarati translations |
| Backend | Python + FastAPI | REST endpoints and direct integration with Python ML |
| Server | Uvicorn | ASGI server |
| Validation | Pydantic | Request/response validation and OpenAPI schemas |
| Database | Local PostgreSQL | Structured, relational, time-indexed agricultural records |
| ORM | SQLAlchemy | Database models, sessions and queries |
| DB driver | Psycopg (v3) | PostgreSQL connectivity |
| Migrations | Alembic | Version-controlled database schema changes |
| Config | python-dotenv / environment settings | Secrets and environment configuration |
| CORS | FastAPI middleware | Explicit allowed frontend origins |
| ML | Scikit-learn | CPU-only model training and inference |
| Algorithms | Random Forest Regressor, Linear Regression, seasonal naive baseline | Compare nonlinear, linear and simple historical forecasting |
| Data processing | Pandas, NumPy | Dataset generation, cleaning, features, calculations |
| ML analysis | Matplotlib | Offline evaluation plots |
| Model storage | Joblib | Serialize trusted trained pipelines; load once at backend startup |
| Data source | Synthetic CSV + JSON | Reproducible offline dataset, seed PostgreSQL |
| API testing | Postman + Swagger UI | Manual API demonstrations and checks |
| Automated testing | Pytest, Vitest, React Testing Library | Backend, model, frontend tests |
| DB administration | pgAdmin or psql | Optional local database inspection |
| Development | VS Code, Codex | AI-assisted implementation |
| Version control | Git, GitHub | Source control and documentation |
| Optional deployment | Vercel (frontend), Render (backend and hosted PostgreSQL if needed) | Public demo; verify current plan limitations before selecting |

FastAPI is preferred to Express.js because the ML libraries are Python-native; a single backend avoids a separate Node-to-Python service. PostgreSQL is preferred to MongoDB because crop, market, date and price data benefit from relational constraints and time-indexed SQL queries. No GPU is needed for the chosen models. Node.js is only required for frontend development/build.

## 4. Product scope and UX

| Feature | Required behavior |
|---|---|
| Landing page | Explain problem, workflow, benefits and synthetic-data disclaimer; clear CTA to dashboard |
| Dashboard | Summary cards, market trends, price history, top ranked crops, data mode, recent forecasts |
| Price forecasting | Select crop, market, forecast horizon (30/60/90 days), display historical vs forecast line, expected harvest price and uncertainty |
| Crop recommendation | Location, season, land acreage, soil type/pH, expected harvest date, simulated weather; rank suitable crops with score, factors and reasons |
| Profit calculator | Revenue, total cultivation expenses, net profit, break-even price, ROI when defined |
| Market comparison | Compare simulated mandis by crop and date; price, demand and market location |
| Weather analysis | Simulated temperature, humidity and rainfall with explicit period and units |
| Risk analysis | Historical volatility, uncertainty, low/medium/high relative risk, explain threshold assumptions |
| What-if analysis | Change price, cost, yield, weather scenario; show baseline vs adjusted scenario |
| Explainability | Factor scores, feature importance and caveat that importance is not causation; no fabricated explanations |
| Model performance | Actual synthetic holdout MAE, RMSE, R², MAPE (valid nonzero prices), baseline comparison and training metadata |
| Report export | Download CSV/printable report with inputs, units, generated timestamp and synthetic-data disclaimer |
| Multilingual | English default, Hindi, Telugu, Gujarati; fallback to English for missing translations |
| Optional enhancements | Dark mode, browser-local preferences, voice assistance as stretch goal only; no paid LLM requirement |

### UX design requirements

Use a modern agricultural visual theme: deep green, neutral backgrounds, restrained amber accents, readable typography and consistent spacing. Desktop sidebar, mobile navigation, responsive grid, accessible form labels, keyboard focus, contrast and reduced-motion support. Charts must include legends, axis units, tooltips, historical/forecast distinction, and no misleading precision. Provide loading skeletons, empty states, retry controls, error messages, validation and disabled duplicate submits. Avoid placeholder buttons or fake metrics. Use an always-visible **Synthetic data / Demo mode** label; never call simulated prices live. Currency INR (₹), prices per quintal (100 kg), land in acres, yield in quintals/acre, cost in ₹/acre. Display date and timezone consistently (Asia/Kolkata for local presentation; ISO dates in APIs).

### Routes

`/`, `/dashboard`, `/forecast`, `/recommendations`, `/profit`, `/markets`, `/weather`, `/risk`, `/scenarios`, `/model-performance`, `/reports`, `/settings`, and a 404 page. Core demo routes must work on refresh when deployed with SPA fallback. Optional pages may share components; do not add dead navigation.

## 5. Architecture and data flow

```mermaid
flowchart TD
  G[Deterministic synthetic data generator] --> F[CSV and JSON]
  F --> DB[(Local PostgreSQL)]
  F --> P[Pandas preprocessing and lag features]
  P --> T[CPU training and chronological evaluation]
  T --> J[Joblib pipelines and metrics JSON]
  U[Farmer browser] --> R[React JavaScript frontend]
  R <-->|Axios HTTP JSON| A[FastAPI REST backend]
  A <-->|SQLAlchemy Psycopg| DB
  A --> J
  A --> B[Recommendation profit and risk services]
  B --> DB
  A --> R
```

Training is offline, separate from API request handling. At startup, the backend loads trusted local model artifacts once. Each request validates inputs, queries appropriate data, computes features using only available historical information, makes predictions, calculates profit/risk/recommendations, optionally persists results and returns JSON. The frontend renders results; do not duplicate business logic unnecessarily. A public browser must never connect directly to PostgreSQL.

## 6. Repository structure

```text
AgriPredict-AI/
├── AGENT.md                     # this master specification
├── AGENTS.md                    # optional Codex discovery copy or pointer
├── README.md
├── .gitignore
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── charts/
│   │   │   ├── forms/
│   │   │   └── common/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/api.js
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── locales/{en,hi,te,gu}.json
│   │   ├── utils/
│   │   ├── tests/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── components.json
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── .env.example
│   └── vercel.json
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── routes/             # crops, prices, forecast, recommendations, etc.
│   │   ├── models/             # SQLAlchemy models
│   │   ├── schemas/            # Pydantic schemas
│   │   ├── services/           # forecasting, recommendation, profit, risk
│   │   ├── database/           # engine, session, base
│   │   └── utils/
│   ├── ml/
│   │   ├── __init__.py
│   │   ├── generate_data.py
│   │   ├── preprocess.py
│   │   ├── train_model.py
│   │   ├── predict.py
│   │   ├── recommend.py
│   │   └── evaluate.py
│   ├── data/
│   │   ├── crops.json
│   │   ├── historical_prices.csv
│   │   ├── weather.json
│   │   ├── market_demand.json
│   │   ├── soil_data.json
│   │   ├── market_prices.json
│   │   ├── cultivation_costs.json
│   │   ├── crop_yield.json
│   │   └── dataset_manifest.json
│   ├── saved_models/
│   │   ├── random_forest.joblib
│   │   ├── linear_regression.joblib
│   │   ├── preprocessing.joblib  # optional if not embedded in pipeline
│   │   └── model_metrics.json
│   ├── scripts/seed_data.py
│   ├── migrations/
│   ├── alembic.ini
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
├── database/
│   ├── schema.sql              # optional generated reference; migrations authoritative
│   └── README.md
└── docs/
    ├── architecture.md
    ├── api.md
    ├── data_dictionary.md
    ├── model_card.md
    ├── testing.md
    ├── deployment.md
    ├── phase_status.md
    ├── postman_collection.json
    └── demo_script.md
```

Use Python packages and imports consistently. The canonical seed entry point is `backend/scripts/seed_data.py`; avoid duplicate seeding logic. Create empty directories only when needed. Store small demo artifacts only if appropriate; otherwise regenerate or distribute them via a documented trusted artifact process. Ignore `.env`, `.venv`, `node_modules`, `dist`, caches, local DB dumps and generated large files. Keep `.env.example` tracked.

## 7. Synthetic data specification

### 7.1 Coverage and generation

Use ten crops: rice, wheat, maize, cotton, tomato, onion, potato, soybean, groundnut, sugarcane. Include Kharif, Rabi, Zaid and crop-specific multi-season availability as configurable prototype metadata. Proposed five states: Gujarat, Andhra Pradesh, Maharashtra, Punjab and Uttar Pradesh; four simulated markets per state (20 total), with stable IDs and clearly fictional/demo market records. Use three years of daily history ending at a configurable `as_of_date`. Full grid is approximately 219,000 rows (10 × 20 × 1,095; leap days may change count). Default to a smaller CPU-friendly training profile (weekly aggregates or selected markets) if required, while retaining consistent data semantics. Use seed 42 by default; generator accepts seed, start/end dates and profile. Set date range explicitly in manifest; avoid data extending beyond forecast cutoff.

Generate positive prices with crop-specific baseline, seasonality, trend, market/location differences, demand/supply signals, weather-related variation and bounded random noise. Simulate consistent rainfall, temperature, humidity, soil pH, yields and costs. Keep relationships plausible but explicitly artificial. Derive market snapshots from historical prices rather than conflicting random duplicate data. Use realistic units and constraints, not claims about actual mandi prices. Store data provenance, generator version, seed, record counts, units, date range and `data_mode: synthetic` in manifest. Do not use future demand/weather as observed inputs during backtests; future scenarios must be known assumptions or simulated inputs.

### 7.2 Illustrative values (not real prices)

| Crop | INR/quintal | Temperature °C | Rainfall mm (example period) | Demand |
|---|---:|---:|---:|---|
| Rice | 2350 | 29 | 180 | high |
| Wheat | 2600 | 22 | 65 | high |
| Maize | 2200 | 27 | 110 | medium |
| Cotton | 7200 | 31 | 85 | high |
| Tomato | 3100 | 26 | 70 | medium |
| Onion | 2800 | 25 | 55 | high |

Weather daily rainfall and monthly totals must not be confused. Demand can be a normalized 0–100 index with documented low/medium/high bands. Soil suitability and yield values are simulated, not agronomic guidance. Validate uniqueness, missing values, range checks, foreign keys, dates and repeatability before seed. Use upserts and transactions for idempotent seeding; do not truncate existing unrelated tables. CSV/JSON remain reproducible source inputs; PostgreSQL is the runtime source for historical and reference data.

## 8. PostgreSQL database design

Use dedicated `agripredict` database. Use identity primary keys, foreign keys, unique natural keys, `DATE` for observations, timezone-aware timestamps for creation, `NUMERIC` for currency, appropriate float/decimal for analytical features, and `JSONB` for versioned flexible metadata. Prefer snake_case. Migrations are authoritative; add indexes for common filters. All generated records carry synthetic provenance directly or through dataset version. Proposed schema:

| Table | Key fields and constraints |
|---|---|
| `crops` | `id` PK, `slug` UNIQUE, `name`, `seasons` JSONB, `duration_days` positive, `soil_preferences` JSONB, `weather_preferences` JSONB |
| `markets` | `id` PK, `slug` UNIQUE, `name`, `state`, `district`, optional coordinates, `is_synthetic` |
| `historical_prices` | `id` PK, `crop_id` FK, `market_id` FK, `price_date`, `min_price`, `max_price`, `modal_price` positive; min ≤ modal ≤ max; UNIQUE(crop_id,market_id,price_date) |
| `weather_data` | `id` PK, `market_id` FK, `observation_date`, `temperature_c`, `rainfall_mm` nonnegative, `humidity_pct` 0–100; UNIQUE(market_id,observation_date) |
| `market_demand` | `id` PK, `crop_id` FK, `market_id` FK, `observation_date`, `demand_index` 0–100, `supply_index` 0–100; UNIQUE(crop_id,market_id,observation_date) |
| `soil_data` | `id` PK, `market_id` FK, `soil_type`, `ph` 0–14, optional suitability metadata; UNIQUE(market_id,soil_type) |
| `cultivation_costs` | `id` PK, `crop_id` FK, `market_id` FK, `season`, `year`, `seeds`, `fertilizer`, `labor`, `irrigation`, `other` nonnegative INR/acre; UNIQUE(crop_id,market_id,season,year) |
| `crop_yields` | `id` PK, `crop_id` FK, `market_id` FK, `season`, `year`, `yield_quintals_per_acre` positive; UNIQUE(crop_id,market_id,season,year) |
| `predictions` | `id` PK, `crop_id` FK, `market_id` FK, `as_of_date`, `horizon_days` (30/60/90), `target_date`, `predicted_price`, `lower_price`, `upper_price`, `model_version`, `input_snapshot` JSONB, `created_at` |
| `recommendations` | `id` PK, `market_id` FK, `input_snapshot` JSONB, `ranked_results` JSONB, `model_version`, `created_at` |

Indexes: historical `(crop_id,market_id,price_date DESC)`, market/date, weather market/date, demand crop/market/date, predictions crop/market/created_at, recommendation created_at. Avoid redundant indexes already covered by unique constraints. Use FK restrictions or explicit documented deletion policy. Query with parameterized ORM statements, transactions and per-request sessions. Use Alembic migrations, no production automatic destructive schema resets. Optional dataset manifest table may track dataset version; file manifest is enough for MVP.

## 9. Machine learning specification

### 9.1 Pipeline

1. Load generated dataset and merge by crop, market and date. Sort each series chronologically; validate missingness, duplicates and units.
2. Construct lag features (1, 7, 14, 30 days), shifted rolling means/std (7 and 30 days), seasonal month/day cyclical encoding, crop/market categorical features, demand/supply and weather observations available at cutoff. Weekly profile must adjust lag definitions explicitly. Fit imputation, encoding and scaling only on training data, preferably in a scikit-learn Pipeline/ColumnTransformer.
3. Split by global chronological cutoffs (proposed 70% train, 15% validation, 15% test); use time-series backtesting, not random split. Ensure target dates for each horizon stay within its partition; avoid overlap leakage. Do not use future observed prices, weather or demand when forecasting.
4. Train seasonal naive baseline (previous comparable season or documented last-value fallback), LinearRegression and RandomForestRegressor. Suggested starting RF: 40–80 trees, max_depth 10–14, min_samples_leaf 3–5, random_state 42, n_jobs 1–2. Cap training size and profile performance on actual laptop. No GPU, large neural models or online training.
5. Forecast 30/60/90 days using direct horizon-specific models as default. Targets are prices at t+h. If displaying intermediate forecast points, train a documented set of intermediate horizons or show only supported targets; do not label interpolated points as model predictions. For arbitrary harvest dates use a supported horizon or explicitly labeled approximation, with validation. Future exogenous factors must be scenario inputs or lagged values.
6. Compare on validation and choose lowest MAE subject to sanity checks; retain seasonal naive if ML does not improve. Evaluate selected models on untouched test period. Report actual values, not invented accuracy.
7. Estimate uncertainty with empirical validation residual quantiles per horizon (e.g., 10th/90th percentiles), clamp lower bound to nonnegative, report observed synthetic holdout coverage. Label approximate simulation intervals, not guarantees. If insufficient residuals, return null and explain.
8. Save fitted pipelines, model version, training config, feature list, date cutoffs, metrics, dataset hash and model card. Load only trusted local Joblib files; never accept user uploads as serialized models.

### 9.2 Evaluation and explanation

- MAE = mean absolute error in INR/quintal; RMSE = square root of mean squared error; R² = regression fit (can be negative); MAPE = mean absolute percentage error for nonzero actual prices only. Report sample count and excluded zero targets. Compare by horizon and optionally crop/market where sufficient data.
- Plot predicted vs actual synthetic test prices using Matplotlib; export metrics JSON for frontend. Report training time and model size if measured. Show actual model name and version. Feature importance or permutation importance may be used for global explanation; clearly distinguish it from per-instance causal explanation. SHAP was considered earlier but is not mandatory for lightweight stack.
- Model card must explain synthetic data, limitations, leakage prevention, model selection, evaluation, reproducibility, intended demo use, and failure cases (new crops/markets, extreme prices, insufficient history, extrapolation).

### 9.3 Recommendation scoring

Filter out unsupported crop/market combinations and incompatible planting/harvest durations or growing conditions under the simulated suitability rules. Normalize all factor values to 0–100 using documented scales. Proposed score = 0.35 × profitability + 0.20 × demand + 0.15 × weather suitability + 0.15 × soil suitability + 0.15 × price stability. Weights configurable, nonnegative, sum to 1. Handle missing factors explicitly (exclude candidate or report unavailable; never silently score as zero). Sort descending, deterministic tie-break by crop slug. Return factor breakdown, expected price, yield, cost, expected net profit, risk and plain-language explanation based on actual calculated factors. Scores are prototype heuristics, not scientifically validated advice.

### 9.4 Profit and risk formulas

- Production (quintals) = acres × yield per acre.
- Revenue = production × price per quintal.
- Expense = acres × sum of cost components per acre.
- Net profit = revenue − expense; ROI % = net profit / expense × 100 if expense > 0; otherwise null. Break-even price = expense / production if production > 0; otherwise null.
- Validate acres > 0, yield > 0 for prediction, price/cost nonnegative; permit negative profit. Example: 5 acres × 20 quintals/acre × ₹2,500 = ₹250,000 revenue; 5 × ₹25,000 = ₹125,000 cost; net ₹125,000 (illustrative).
- Risk: historical coefficient of variation (std/mean) over a documented window (e.g., 90 days) where mean > 0 and enough observations; optional forecast interval width ratio. Suggested low < 10%, medium 10–20%, high > 20% volatility; configurable heuristic thresholds, not calibrated risk probabilities. Return insufficient-data status rather than invented risk.
- What-if scenarios recompute using user-specified price/yield/cost percentage changes and optional simulated weather assumptions; distinguish deterministic sensitivity analysis from new model inference. Prevent negative prices/yields/costs and report assumptions.

## 10. API contract

Base URL local `http://localhost:8000`; API prefix `/api`. JSON request/response, ISO `YYYY-MM-DD` dates, IDs as integers, currency INR, price per quintal. Use explicit Pydantic schemas, typed enums, pagination limits, and consistent status handling. Swagger `/docs`, ReDoc `/redoc`, schema `/openapi.json`. Health endpoint must distinguish liveness from readiness; no secrets in responses.

| Method | Endpoint | Parameters / request | Result |
|---|---|---|---|
| GET | `/health` | none | Process liveness |
| GET | `/ready` | none | DB/model readiness and version; 503 if unavailable |
| GET | `/api/crops` | optional season | Crop IDs, slugs, names, durations, suitability metadata |
| GET | `/api/markets` | state, district, crop_id (optional) | Market IDs and location; optional crop availability |
| GET | `/api/prices/history` | crop_id, market_id, start_date, end_date, page, limit | Ordered daily observations and pagination |
| GET | `/api/prices/compare` | crop_id, date, state optional | Simulated market snapshots, demand |
| POST | `/api/predict` | crop_id, market_id, horizon_days, as_of_date optional | Forecast target points, price, interval, model metadata |
| POST | `/api/recommend` | market_id, season, acres, soil_type, soil_ph optional, harvest_date or horizon_days | Ranked crop results and factor scores |
| GET | `/api/weather` | market_id, start_date, end_date | Simulated weather series and aggregation |
| GET | `/api/soil` | market_id | Simulated soil records |
| GET | `/api/demand` | crop_id, market_id, date range | Demand/supply series |
| GET | `/api/costs` | crop_id, market_id, season, year | Cost breakdown and yield assumptions |
| POST | `/api/profit` | acres, price_per_quintal, yield_per_acre, cost_per_acre | Revenue, expenses, profit, ROI, break-even |
| POST | `/api/risk` | crop_id, market_id, as_of_date, window_days | Volatility, category, thresholds and sample count |
| POST | `/api/scenarios` | baseline profit inputs, price/yield/cost changes | Baseline, adjusted values, deltas and assumptions |
| GET | `/api/dashboard` | market_id optional, as_of_date optional | Summary statistics based on actual stored synthetic records |
| GET | `/api/model/metrics` | optional model/horizon | Actual synthetic evaluation results and dataset metadata |
| GET | `/api/predictions` | crop_id, market_id, page, limit optional | Stored forecast history |
| GET | `/api/reports/predictions/{id}` | prediction ID | CSV or JSON report with disclaimer |

### Example request: forecast

```json
{"crop_id":1,"market_id":1,"horizon_days":30,"as_of_date":"2026-11-27"}
```

### Example response shape (illustrative values only)

```json
{
  "data": {
    "crop_id":1,"market_id":1,"as_of_date":"2026-11-27",
    "horizon_days":30,"target_date":"2026-12-27",
    "predicted_price":2450.0,"lower_price":2200.0,"upper_price":2700.0,
    "currency":"INR","price_unit":"quintal","model":"random_forest",
    "model_version":"example-only","prediction_id":1
  },
  "meta":{"data_mode":"synthetic","disclaimer":"Demonstration only; not a real market forecast."}
}
```

The dates and values above are examples, not a required data cutoff or hardcoded API response. Default cutoff comes from the dataset manifest. Use a consistent envelope for business APIs (`data`, `meta`, optional pagination). For history, include observation date, min/max/modal price. For recommendations include rank, score, factor breakdown, profit, suitability and risk. For errors use consistent machine-readable code/message/details (normalize FastAPI validation errors or document its native 422 format). Return 400 for unsupported semantic inputs, 404 for missing entities, 422 for invalid schema, 503 for unavailable DB/model, 500 for unexpected server errors with sanitized details. No fake success on failed requests. Cap page size (e.g. 500) and date range, prevent SQL injection, configure request timeouts and CORS. Exports must retain demo disclaimer and escape spreadsheet formula-like text.

## 11. Environment and local execution

Prerequisites: supported Node.js LTS compatible with selected Vite, npm, Python 3.11 or 3.12 (verify dependency compatibility), Git, running local PostgreSQL and optional VS Code/Postman/pgAdmin. No GPU, Docker, Supabase, external API key or cloud account required for local execution.

`backend/.env.example` (replace placeholder locally):

```dotenv
DATABASE_URL=postgresql+psycopg://agripredict_user:CHANGE_ME@localhost:5432/agripredict
CORS_ORIGINS=http://localhost:5173
DATA_MODE=synthetic
MODEL_DIR=saved_models
DATA_DIR=data
RANDOM_SEED=42
```

`frontend/.env.example`:

```dotenv
VITE_API_BASE_URL=http://localhost:8000/api
```

Create dedicated DB/user with pgAdmin or psql using local admin access. Example SQL, executed only if names do not exist, replace password securely:

```sql
CREATE ROLE agripredict_user LOGIN PASSWORD 'REPLACE_WITH_LOCAL_SECRET';
CREATE DATABASE agripredict OWNER agripredict_user;
```

Use `.env` locally, URL-encode special password characters. Configure connection and paths relative to backend root, not arbitrary working directories. Setup commands below are implementation targets; ensure scripts and flags actually exist before documenting as runnable.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # macOS/Linux
# Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
# copy .env.example to .env and edit credentials
python -m alembic upgrade head
python -m ml.generate_data --seed 42 --profile demo
python -m scripts.seed_data
python -m ml.train_model --profile demo
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

In a second terminal:

```bash
cd frontend
npm ci   # after package-lock.json exists; npm install for initial setup
# copy .env.example to .env and configure base URL
npm run dev
```

Open `http://localhost:5173`, Swagger `http://localhost:8000/docs`. Confirm `/health` and `/ready`. Frontend client must avoid duplicate `/api` prefixes. If PostgreSQL is unavailable, show explicit setup error; do not silently switch databases. Training should not happen on every request or startup. Use health checks and a clear troubleshooting guide for ports, credentials, missing artifacts, CORS, package installation and Node/Python version mismatch.

## 12. Eight-phase implementation roadmap

Each phase is an independent Codex task. Read this entire file before starting. Update `docs/phase_status.md` with status, files, verification commands and evidence, blockers and next phase. Time estimates are planning assumptions for AI-assisted development, not guarantees. Prioritize a working core demo over optional polish.

### Phase 1 — Project initialization and setup (30 minutes)

**Objective:** Establish a reproducible monorepo and working minimal frontend/backend.

- Inspect existing workspace; initialize Git only if needed. Create folders and ignore rules from section 6.
- Bootstrap Vite React JavaScript template (`npm create vite@latest frontend -- --template react` for an empty target; select compatible version if needed). Configure Tailwind and shadcn/ui in JavaScript mode (`tsx: false` where supported); use installation instructions matching installed versions. Add React Router, Axios, Recharts, Lucide, Motion and i18n dependencies as needed.
- Create Python virtual environment and initial requirements: FastAPI, Uvicorn, Pydantic, SQLAlchemy, Psycopg, Alembic, dotenv, scikit-learn, pandas, numpy, joblib, matplotlib and pytest/httpx. Pin verified versions. Build app factory or consistent entry point, configuration and `/health`.
- Create placeholder landing layout and base API client, no fake forecasts. Configure frontend and backend environment examples, CORS, lint and test scripts. Add README quick start and phase log.
- **Acceptance:** frontend opens; backend `/health` returns 200; Swagger opens; frontend can call health through correct base URL; no TS files introduced; production frontend build succeeds; secrets not tracked. Record actual results.
- **Codex task:** Implement Phase 1 only. Stop at the verification gate and report commands, test output and unresolved issues.

### Phase 2 — PostgreSQL and mock dataset generation (1 hour)

**Objective:** Create consistent synthetic data and database layer.

- Verify local PostgreSQL service and connection parameters without exposing password. Create dedicated database if needed; do not touch unrelated databases.
- Implement SQLAlchemy entities, sessions, Alembic migrations, constraints and indexes from section 8. Create data dictionary and optional schema reference.
- Implement deterministic generator CLI with seed/date/profile, ten crops, five states, twenty simulated markets and three-year historical coverage; create all CSV/JSON files and manifest. Ensure seasonality, price changes, weather, demand, soil, yield and costs are internally consistent.
- Implement transaction-based idempotent seed script, validate datasets before loading, document row counts and seed process. Add basic crop/market repository queries and tests.
- **Acceptance:** fresh migration succeeds; seed runs twice without duplicate rows; data counts match manifest; all relations/ranges valid; same seed yields same content; local DB query returns real seeded rows; no external API or GPU.
- **Codex task:** Implement Phase 2 only after Phase 1 verification. Stop if database credentials or service are unavailable, provide exact remediation rather than switching databases.

### Phase 3 — Machine learning and forecasting engine (1–2 hours)

**Objective:** Train and validate working CPU prediction pipelines.

- Build feature engineering, chronological splits, seasonal naive baseline, Linear Regression and Random Forest models. Use lightweight profile and bounded CPU concurrency. Implement 30/60/90-day horizon predictions, artifact loading and metadata.
- Evaluate actual MAE, RMSE, R², MAPE, sample counts and baseline comparison, save model metrics and plots. Select model based on validation performance. Implement approximate uncertainty and limitation notes.
- Implement reusable recommendation, profit and risk functions with documented weights and formulas. Test leakage boundaries, invalid inputs, missing history, repeatability and fallback behavior. Write model card.
- **Acceptance:** training runs on CPU; artifact files generated and reloadable; forecast values originate from actual model; test metrics are measured; no future leakage; forecast target dates correct; inference does not retrain; recommendation scores are traceable and normalized.
- **Codex task:** Implement Phase 3 only. Record actual metrics and training runtime; do not invent target accuracy or conceal baseline outperforming ML.

### Phase 4 — FastAPI REST API development (1–2 hours)

**Objective:** Expose database and ML functions through robust APIs.

- Implement all core endpoints and contracts from section 10, routers, schemas, services, repositories and response metadata. Add model artifact loading on application lifespan and `/ready`.
- Integrate PostgreSQL and prediction pipelines, persist forecasts/recommendations, calculate profit, risk and scenario comparisons, export reports. Configure input validation, error handling, pagination, CORS and structured logging without secrets.
- Add API tests, Postman collection and API documentation. Exercise valid and invalid requests in Swagger. Avoid stub endpoints presented as complete.
- **Acceptance:** core API routes return correct schema and seeded data; valid prediction calls invoke trained model; invalid requests return correct status; missing DB/model yields actionable error; profit fixtures match expected math; Swagger and automated backend tests pass.
- **Codex task:** Implement Phase 4 only. Include example requests and actual outputs with synthetic labels.

### Phase 5 — Premium frontend UI/UX (2–3 hours)

**Objective:** Establish responsive product design and reusable frontend architecture.

- Build landing page, dashboard shell, sidebar/mobile navigation, page routes, design system, cards, form controls, charts, empty/error/loading components and responsive layouts. Use Tailwind, shadcn/ui, Lucide and tasteful Motion animation.
- Build page scaffolds for all core features and settings, clear synthetic badge and accessible labels, keyboard navigation and reduced motion. Use development fixtures only for layout if necessary; label and isolate them, remove in Phase 7.
- Implement language/theme preferences, i18n structure and fallback. Add frontend tests for shared components and navigation.
- **Acceptance:** routes navigate without broken links; mobile and desktop layouts work; no overflow or inaccessible core controls; build/lint/tests pass; placeholder data cannot be mistaken for live predictions.
- **Codex task:** Implement Phase 5 only. Report pages/components, responsive checks and remaining integration tasks.

### Phase 6 — Core features and dashboard (2–3 hours)

**Objective:** Implement the product workflows and connect feature screens to API contracts.

- Dashboard, historical price filters, 30/60/90-day forecasts and uncertainty chart; crop recommendation form with rank and explanations; profit calculator and what-if scenarios; simulated mandi comparison, weather and soil views; risk analysis; model performance and report export.
- Use API client, filter controls, form validation, currency/date units, loading/error states, accessible charts and meaningful empty states. Provide language strings in English/Hindi/Telugu/Gujarati for core workflow; document any incomplete translations.
- Include model metadata, demo mode label and plain explanations. Use actual response data rather than random frontend calculations except explicitly local calculator previews. Optional voice assistance only after core workflows are stable.
- **Acceptance:** each core page has a functioning workflow; recommendation factors sum correctly; forecast and market filters work; calculations and report labels correct; model metrics are real synthetic test output; no dead actions.
- **Codex task:** Implement Phase 6 only. Prioritize prediction, recommendation and profit if time is limited; report unfinished stretch features explicitly.

### Phase 7 — Full-stack integration and testing (1–2 hours)

**Objective:** Validate end-to-end behavior and remove development shortcuts.

- Connect all pages to the actual FastAPI/PostgreSQL/ML stack. Remove temporary fixture data from production path. Verify environment URL, CORS, serialization, filters, dates, units and error propagation.
- Run all automated tests, end-to-end smoke checks, browser console checks, mobile/desktop checks, production build and a clean-machine setup rehearsal if feasible. Profile slow DB queries, limit response sizes and optimize chart rendering. Ensure model loads once, no repeated retraining.
- Audit secrets, `.gitignore`, dependencies, input validation, SQL safety and synthetic labeling. Document issues and fix critical bugs.
- **Acceptance:** seed-to-prediction-to-recommendation-to-export workflow passes; frontend/backend tests and build pass; no unexplained console errors; failures are visible, not hidden behind fake data; no secrets tracked; all mandatory demo flows reproducible.
- **Codex task:** Implement Phase 7 only. Produce a test matrix with PASS/FAIL/NOT RUN and evidence. Do not claim unrun tests passed.

### Phase 8 — Final polish, deployment and hackathon preparation (1 hour or more)

**Objective:** Produce a reliable demonstration and complete handoff.

- Finalize README, architecture, API docs, data dictionary, model card, test report, deployment guide and phase log. Prepare presentation outline, screenshots if available, demo script and judge Q&A. Push to GitHub only when authorized and credentials are available; do not publish secrets.
- Confirm local demonstration works offline after setup. Optionally deploy frontend/backend/database following section 14, only if hosting access and cost approval are available. Verify public URL, API readiness, SPA refresh, CORS, secrets, seeded data and inference. Do not claim deployment if no live verification.
- **Acceptance:** repeatable local setup; all critical features demonstrated; real measured evaluation and limitations documented; repo clean; presentation ready; deployment status explicitly local-only or verified public URLs. Record blockers and optional features left undone.
- **Codex task:** Finish Phase 8, provide final delivery checklist, evidence and demo instructions. No unrelated refactors.

**Planning estimate:** approximately 10–15 hours using AI-assisted coding; debugging, package compatibility, database setup, translation, model validation and hosting may extend this substantially. A smaller local MVP is preferable to unfinished advanced features. Phase completion is determined by evidence, not time spent.

## 13. Testing strategy and acceptance matrix

### 13.1 Automated tests

Backend: `cd backend && python -m pytest -q`. Use dedicated test PostgreSQL database or isolated schema for integration tests; never run destructive tests against developer or demo DB. Use dependency overrides and test fixtures; unit tests may avoid DB but integration tests must use PostgreSQL, not SQLite. Test API via FastAPI TestClient/httpx. Frontend: `cd frontend && npm run test -- --run` (configure Vitest script), `npm run lint`, `npm run build`. Add React Testing Library tests, mock network only inside test code. Optional browser E2E automation if installed; otherwise document manual browser checks.

| Area | Minimum tests / expected outcome |
|---|---|
| Generator | Same seed/date/profile gives same data; different seed changes stochastic values; no duplicate keys; valid ranges and references |
| Database | Migrate clean database; idempotent seed; FK and unique constraints; query crop history ordered by date; rollback on failed seed |
| Preprocessing | Lag/rolling features use past only; train transforms never fit on test; horizon targets stay within partitions; missing history handled |
| Model | CPU train, save/reload, finite positive predictions, deterministic seed, correct forecast dates, actual metrics and baseline comparison |
| Forecast uncertainty | Lower ≤ estimate ≤ upper when available; coverage measured; unavailable interval explicitly null |
| Recommendation | Scores 0–100, normalized weights, stable ranking, incompatible candidate filtered, missing factor handled, explanations match calculations |
| Profit | Example 5 acres/20 yield/2500 price/25000 cost yields 250000 revenue, 125000 expenses and 125000 net; loss scenario; invalid acres; zero expense ROI null |
| Risk | Stable series, volatile series, insufficient observations, zero mean handling; threshold boundaries |
| Scenario | Zero adjustment matches baseline; invalid negative outcomes rejected; recalculated deltas correct |
| API | Health/readiness, each core route success, bad input 422/400, missing entity 404, unavailable model/DB 503, pagination caps, response metadata |
| Frontend | Routing, form validation, API error/retry, loading/empty state, chart legends/units, filters, demo badge, responsive layout, translations |
| Export | Correct content, units, inputs, model version, disclaimer, formula injection safety |
| Security | No committed secrets, parameterized SQL, restricted CORS, sanitized logs/errors, no unsafe artifact uploads |
| Integration | Local DB → FastAPI → React forecast → recommendation → profit → export; actual model called, no fallback fake data |
| Deployment | Build success, health/readiness, public API connectivity if deployed, SPA refresh, CORS, persistence and environment config |

### 13.2 Manual demonstration checklist

- Launch PostgreSQL, backend and frontend using documented commands; confirm readiness and data mode.
- Open dashboard on desktop and mobile viewport; change crop, market and date filters.
- Forecast rice or maize at 30, 60, 90 days; show actual model metadata and historical/forecast distinction.
- Select a season, soil and acreage; generate recommendation ranking, inspect factor breakdown and risk.
- Change price/yield/cost in profit and scenario forms; check expected arithmetic and loss handling.
- Compare markets and simulated weather; export a report; switch language; inspect actual model metrics.
- Stop backend temporarily, check clear error and retry behavior; restart and verify recovery.
- Record actual tests with command, date, expected and actual result; mark NOT RUN where unavailable. Do not fabricate test counts or scores.

## 14. Deployment and operations

### 14.1 Primary option — local hackathon demo

This is the required deployment mode. Use existing PostgreSQL on localhost, local backend Uvicorn and Vite dev server (or production build served locally). No internet needed after dependencies, data and models are prepared. Bring local dataset, trained artifacts, README, and optional backup screenshots/video clearly labeled as backup. Keep a known-good commit. Use localhost binding; do not expose DB or debug endpoints publicly. For an integrated local production-like demo, serve built static frontend through a suitable local server with SPA fallback and configure API URL/CORS accordingly.

### 14.2 Optional public deployment — Vercel + Render

Public frontend cannot reach the laptop's localhost backend or database. A remote backend and accessible PostgreSQL are required. Use hosted PostgreSQL from a provider such as Render only if available and approved; no Supabase. Hosting limits, pricing, sleep behavior, persistent storage and build resources may change; verify current provider docs and account availability before deployment. No guarantee of free hosting. If hosting is unavailable, remain local-only and state it clearly.

1. GitHub: commit reviewed code, `.env.example`, lockfiles and docs; exclude secrets and large generated files. Push only with user authorization.
2. PostgreSQL: provision dedicated hosted DB; configure SSL as required; keep credentials in backend secret settings. Run migrations and idempotent seed as an explicit one-time operation with approved access. Do not expose direct database URL to frontend.
3. Render backend: choose backend root; build command `pip install -r requirements.txt`; start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`. Configure `DATABASE_URL`, `CORS_ORIGINS`, data/model paths and data mode. Ensure actual driver scheme (`postgresql+psycopg`) and SSL options. Provide trusted trained model artifacts in build/release or generate them in a controlled build step if resource limits allow. Do not train per request. Run migrations using supported pre-deploy/manual job; verify artifact persistence across restarts. Configure health checks and inspect logs without leaking secrets.
4. Vercel frontend: root `frontend`, Vite framework, install `npm ci`, build `npm run build`, output `dist`. Set `VITE_API_BASE_URL=https://<backend-host>/api` before build. Add SPA rewrite in `frontend/vercel.json` (verify platform syntax), e.g. `{"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}`. Ensure static assets work and API requests go to backend domain.
5. Set backend CORS to exact public frontend origin, redeploy if configuration changes, verify HTTPS and no mixed content. Test `/health`, `/ready`, prediction, recommendation, export and deep links. Document verified frontend/backend URLs and date, not guessed links.
6. Rollback: keep previous verified Git commit and artifact version; use provider rollback where available. Avoid irreversible migrations without backups. Monitor logs and synthetic dataset/model compatibility. No public user accounts or sensitive personal data in core prototype.

### 14.3 Operational troubleshooting

| Issue | Action |
|---|---|
| PostgreSQL connection refused | Check service, port and host; confirm dedicated DB exists |
| Authentication failed | Check local `.env`, password encoding and permissions; never print credentials |
| Missing tables | Run Alembic upgrade on correct database |
| Empty dashboard | Check manifest, seed counts, selected filters and API response |
| Model not ready | Run training command, confirm artifact version/path, restart backend |
| CORS error | Verify exact frontend origin and API URL, not blanket wildcard with credentials |
| Vite build error | Verify supported Node version, lockfile and installed packages |
| Public frontend cannot reach API | Check HTTPS, backend availability and build-time environment URL |
| Hosting sleep/resource limits | Warm up before demo if allowed; use local backup; do not promise uptime |

## 15. Documentation, demo and presentation

README must contain problem statement, project objective, screenshots if actually captured, features, stack, architecture, prerequisites, installation and run commands, environment variables, database migration and seed, model training, API examples, testing, deployment, limitations and synthetic disclaimer. Include credits and license only if chosen by project owner; no invented team roles or GitHub URLs.

Suggested presentation: problem and farmer pain points; proposed solution; architecture and technology stack; synthetic data pipeline; ML models and evaluation; live feature demo; impact potential; limitations and future work. Use actual measured metrics and screenshots, not fabricated numbers.

### Judge explanation

"AgriPredict AI is a full-stack agricultural decision-support prototype. React and JavaScript provide the dashboard, Python and FastAPI handle REST APIs, and local PostgreSQL stores structured synthetic agricultural data. Scikit-learn models forecast crop prices on a CPU. We compare Random Forest, Linear Regression and a seasonal baseline using chronological validation. A transparent weighted scoring system combines expected profitability, market demand, weather, soil and price stability to rank crops. All current results are synthetic demonstration outputs; real-world validation is required before agricultural use."

### Suggested judge Q&A

| Question | Answer |
|---|---|
| Why FastAPI instead of Express? | Python-native ML integration avoids a separate service; built-in validation and OpenAPI docs. |
| Why PostgreSQL instead of MongoDB? | Relational crop/market/date records, constraints and indexed queries fit the data model. |
| Why JavaScript instead of TypeScript? | Agreed familiar frontend stack; validation is enforced in backend schemas and frontend forms. |
| Why mock data? | Reproducible offline demonstration without external feeds; clearly limited to synthetic validation. |
| Is the ML real? | Yes if implemented as specified: trained CPU regression pipelines produce forecasts from synthetic features; show artifacts and measured test metrics. |
| Why no GPU? | Small tabular regression models can train on normal CPU; cap dataset and model size. |
| How prevent leakage? | Chronological splits, shifted lag features and no future observed covariates. |
| How recommend crops? | Simulated suitability filter plus transparent weighted normalized factors and profit/risk calculations. |
| Can farmers trust the results? | Not for actual financial or agricultural decisions until real data and domain validation are added. |
| How scale later? | Replace generator with validated historical sources, improve model and agronomic constraints, host managed DB/backend and add monitoring. |

Future work (not mandatory): verified AGMARKNET/data.gov.in market data, Open-Meteo historical/weather APIs, real soil and yield data, region-specific agronomy validation, more robust time-series models, SHAP explanations, authentic multilingual review, optional accounts/voice assistance and monitoring. Do not integrate these into current offline core unless user explicitly changes scope.

## 16. Final definition of done

- [ ] All eight phases completed or explicitly documented as incomplete with reasons.
- [ ] React/Vite/JavaScript frontend, FastAPI backend and local PostgreSQL work together.
- [ ] Synthetic data generated reproducibly, seeded and clearly identified everywhere.
- [ ] CPU-trained models load and forecast supported horizons; actual evaluation and limitations documented.
- [ ] Prediction, recommendation, profit, market comparison, weather, risk, scenario, model metrics and report workflows work or have explicit documented gaps.
- [ ] Core UI responsive, accessible, localized as scoped, error states and navigation tested.
- [ ] Backend/frontend tests, build and end-to-end smoke test executed with real evidence.
- [ ] No committed secrets, paid API requirements, GPU, TypeScript, Supabase, SQLite or unnecessary second backend.
- [ ] Local run guide, API docs, database schema, data dictionary, model card and deployment guide complete.
- [ ] GitHub/deployment status accurately reported; public deployment optional, not falsely claimed.
- [ ] Hackathon demo script and judge Q&A ready; no unsupported real-world accuracy claims.

## 17. Agent handoff report template

At the end of each phase, report:

```text
Phase: <number and name>
Status: PASS / PARTIAL / BLOCKED
Implemented:
Changed files:
Commands executed:
Tests and actual outcomes:
Known issues / assumptions / limitations:
How to run and verify:
Next phase prerequisites:
```

Do not proceed to the next phase when critical acceptance checks fail. Preserve this master specification; if a requirement must change, explain the reason and obtain user direction when the change is material. For Codex automatic repository instructions, use a root `AGENTS.md` copy or pointer to this user-requested `AGENT.md` if appropriate; keep one authoritative specification to avoid drift.
