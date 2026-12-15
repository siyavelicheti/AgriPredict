# AgriPredict AI — Smart Crop Selection & Price Forecasting

> **Problem Statement PS-9:** Intelligent Crop Price Prediction and Forecasting for Crop Selection.  
> An end-to-end, production-grade agricultural decision-support platform that forecasts crop harvest prices, ranks optimal crop suitability across agro-climatic conditions, calculates cultivation economics, and simulates regional mandi dynamics.

[![Backend Tests](https://img.shields.io/badge/backend%20tests-31%20passing-emerald)](backend/tests/)
[![Frontend Tests](https://img.shields.io/badge/frontend%20tests-16%20passing-emerald)](frontend/src/tests/)
[![Code Quality](https://img.shields.io/badge/oxlint-0%20errors-emerald)](frontend/)
[![Python](https://img.shields.io/badge/python-3.12-blue)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/fastapi-0.115+-teal)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/react-19-blue)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/postgresql-14+-blue)](https://www.postgresql.org/)
[![Scikit-Learn](https://img.shields.io/badge/scikit--learn-1.6+-orange)](https://scikit-learn.org/)
[![License](https://img.shields.io/badge/license-MIT-neutral)](LICENSE)

> [!IMPORTANT]
> **Synthetic Demonstration Data Notice:**  
> All agricultural records, mandi price series, weather observations, soil profiles, and crop forecasts generated or displayed by AgriPredict AI are deterministic synthetic data engineered solely for hackathon evaluation and algorithmic demonstration. They do not constitute actual agricultural, agronomic, or financial advice for real-world farming operations.

---

## Table of Contents

- [1. Architecture Overview & Diagrams](#1-architecture-overview--diagrams)
  - [A. High-Level System Architecture](#a-high-level-system-architecture)
  - [B. Database Entity Relationship Diagram (ERD)](#b-database-entity-relationship-diagram-erd)
  - [C. Machine Learning Forecasting Sequence](#c-machine-learning-forecasting-sequence)
  - [D. Multi-Factor Crop Suitability Engine](#d-multi-factor-crop-suitability-engine)
- [2. Agricultural Intelligence Capability Matrix](#2-agricultural-intelligence-capability-matrix)
- [3. Key Architectural Patterns & ML Design](#3-key-architectural-patterns--ml-design)
- [4. Environment Variables Configuration](#4-environment-variables-configuration)
- [5. Local Development Setup Guide](#5-local-development-setup-guide)
  - [Prerequisites](#prerequisites)
  - [Step 1: Clone Repository & Setup Environment Files](#step-1-clone-repository--setup-environment-files)
  - [Step 2: Database Initialization & Alembic Migrations](#step-2-database-initialization--alembic-migrations)
  - [Step 3: Deterministic Data Generation & Seeding](#step-3-deterministic-data-generation--seeding)
  - [Step 4: CPU Machine Learning Model Training](#step-4-cpu-machine-learning-model-training)
  - [Step 5: Start FastAPI Backend Server](#step-5-start-fastapi-backend-server)
  - [Step 6: Start React Frontend Application](#step-6-start-react-frontend-application)
  - [Step 7: Starting and Stopping Local PostgreSQL](#step-7-starting-and-stopping-local-postgresql)
- [6. Production Deployment Instructions](#6-production-deployment-instructions)
  - [A. Production Database Setup](#a-production-database-setup)
  - [B. Backend Deployment (Render / VPS)](#b-backend-deployment-render--vps)
  - [C. Frontend Deployment (Vercel)](#c-frontend-deployment-vercel)
- [7. REST API Catalog & Endpoints](#7-rest-api-catalog--endpoints)
- [8. Model Performance & Synthetic Holdout Evaluation](#8-model-performance--synthetic-holdout-evaluation)
- [9. Project Directory Structure](#9-project-directory-structure)
- [10. Testing, Quality Assurance & Security Audit](#10-testing-quality-assurance--security-audit)
- [License & Author](#license--author)

---

## 1. Architecture Overview & Diagrams

AgriPredict AI operates as a decoupled full-stack platform comprising a lightweight CPU-trained Scikit-Learn regression engine, a high-performance Python FastAPI REST backend, a local relational PostgreSQL database, and a white-first React 19 single-page application.

### A. High-Level System Architecture

```mermaid
flowchart TD
  subgraph DataLayer["Deterministic Synthetic Data Pipeline"]
    GEN["generate_data.py (Seed 42)"] --> CSV["146,000+ Price Records (CSV)"]
    GEN --> JSON["Agro-Climatic & Cost Data (JSON)"]
    CSV & JSON --> SEED["seed_data.py"]
    SEED --> PG[(PostgreSQL 14+ Relational DB)]
  end

  subgraph MLLayer["CPU Machine Learning Engine"]
    PG --> PREP["Lag Feature Engineering (t-1 to t-30)"]
    PREP --> TRAIN["Direct-Horizon Model Training"]
    TRAIN --> MODELS["Joblib Serialized Pipelines (30d, 60d, 90d)"]
    TRAIN --> METRICS["model_metrics.json (Holdout Evaluation)"]
  end

  subgraph BackendLayer["FastAPI ASGI REST Backend"]
    MODELS & METRICS --> INFER["Inference & Uncertainty Engine"]
    PG <--> ORM["SQLAlchemy + Psycopg 3 Connection Pool"]
    ORM --> SVCS["Crop Recommendation, Profit & Risk Services"]
    INFER --> SVCS
    SVCS --> API["FastAPI REST Endpoints (/api/v1)"]
  end

  subgraph FrontendLayer["React 19 White-First Frontend"]
    API <--> AXIOS["Axios Client (Timeouts & Error Normalizer)"]
    AXIOS --> CTX["React Context & State Hooks"]
    CTX --> UI["Responsive Analytical Dashboard & Visualizations"]
    UI --> RECHARTS["Recharts Dual-Axis Momentum Visualizations"]
  end
```

### B. Database Entity Relationship Diagram (ERD)

The database schema enforces relational integrity across commodities, mandis, daily price series, agro-meteorology, soil properties, and cultivation economics:

```mermaid
erDiagram
  CROPS ||--o{ HISTORICAL_PRICES : "tracked in"
  MARKETS ||--o{ HISTORICAL_PRICES : "quoted at"
  CROPS ||--o{ MARKET_DEMAND : "demanded for"
  MARKETS ||--o{ MARKET_DEMAND : "observed at"
  MARKETS ||--o{ WEATHER_DATA : "measured at"
  MARKETS ||--o{ SOIL_DATA : "classified for"
  CROPS ||--o{ CULTIVATION_COSTS : "expended on"
  MARKETS ||--o{ CULTIVATION_COSTS : "incurred at"
  CROPS ||--o{ CROP_YIELDS : "yielded by"
  MARKETS ||--o{ CROP_YIELDS : "harvested at"
  CROPS ||--o{ PREDICTIONS : "forecasted for"
  MARKETS ||--o{ PREDICTIONS : "targeted at"
  MARKETS ||--o{ RECOMMENDATIONS : "ranked for"

  CROPS {
    int id PK
    string slug UK
    string name
    string category
    jsonb seasons
    int duration_days
    jsonb soil_preferences
    jsonb weather_preferences
  }

  MARKETS {
    int id PK
    string slug UK
    string name
    string state
    string district
    float latitude
    float longitude
    boolean is_synthetic
  }

  HISTORICAL_PRICES {
    int id PK
    int crop_id FK
    int market_id FK
    date price_date
    numeric min_price
    numeric max_price
    numeric modal_price
  }

  WEATHER_DATA {
    int id PK
    int market_id FK
    date observation_date
    float temperature_c
    float rainfall_mm
    float humidity_pct
  }

  MARKET_DEMAND {
    int id PK
    int crop_id FK
    int market_id FK
    date observation_date
    float demand_index
    float supply_index
  }

  SOIL_DATA {
    int id PK
    int market_id FK
    string soil_type
    float ph
    float organic_carbon_pct
  }

  CULTIVATION_COSTS {
    int id PK
    int crop_id FK
    int market_id FK
    string season
    int year
    numeric total_cost_per_acre
  }

  CROP_YIELDS {
    int id PK
    int crop_id FK
    int market_id FK
    string season
    int year
    float yield_quintals_per_acre
  }

  PREDICTIONS {
    int id PK
    int crop_id FK
    int market_id FK
    int horizon_days
    date target_date
    numeric predicted_price
    numeric lower_price
    numeric upper_price
    string model_name
  }

  RECOMMENDATIONS {
    int id PK
    int market_id FK
    jsonb input_snapshot
    jsonb ranked_results
    string model_version
  }
```

### C. Machine Learning Forecasting Sequence

When a farmer or judge requests a crop price forecast, features are derived strictly from information available at cutoff time, eliminating lookahead data leakage:

```mermaid
sequenceDiagram
  autonumber
  actor User as Farmer / Decision Maker
  participant UI as React Dashboard
  participant API as FastAPI Backend
  participant DB as PostgreSQL DB
  participant ML as Scikit-Learn Pipeline

  User->>UI: Selects Crop, Mandi & Horizon (30 / 60 / 90 Days)
  UI->>API: POST /api/predict (crop_id, market_id, horizon_days)
  API->>DB: Query trailing 30-day historical prices & weather
  DB-->>API: 30-day historical observation window
  API->>API: Compute Lag Features (t-1, t-7, t-14, t-30, rolling mean, std)
  API->>ML: Predict future harvest price with Direct-Horizon Model
  ML-->>API: Expected modal harvest price (INR/quintal)
  API->>API: Apply 10th-90th empirical residual uncertainty interval
  API->>DB: Persist prediction audit record in predictions table
  API-->>UI: JSON (predicted_price, lower_price, upper_price, historical_series)
  UI-->>User: Renders interactive historical vs forecast trajectory & confidence bands
```

### D. Multi-Factor Crop Suitability Engine

The recommendation engine normalizes 5 agro-economic factors on a 0–100 scale to determine deterministic suitability rankings:

```mermaid
flowchart LR
  subgraph Inputs["Farmer Input Parameters"]
    L[Land Acreage]
    S[Season: Kharif / Rabi / Zaid]
    M[Target Mandi & State]
    SOIL[Soil Type & pH]
    H[Harvest Horizon Days]
  end

  subgraph Factors["5-Factor Weighted Scoring (Sum = 1.0)"]
    F1["Projected Net Profit Margin (35%)"]
    F2["Market Demand & Liquidity (20%)"]
    F3["Agro-Weather Suitability (15%)"]
    F4["Soil Texture & pH Compatibility (15%)"]
    F5["Historical Price Stability (15%)"]
  end

  subgraph Output["Ranked Advisory Output"]
    R1["Rank 1: Highest Composite Score"]
    R2["Rank 2: Alternative Candidate"]
    R3["Rank 3: Low-Risk Alternative"]
  end

  Inputs --> Factors
  F1 & F2 & F3 & F4 & F5 --> Output
```

---

## 2. Agricultural Intelligence Capability Matrix

AgriPredict AI models 10 high-value Indian commodities across 20 mandis located in 5 key agricultural states:

| Commodity | Category | Primary Seasons | Typical Duration | Base Price (INR/Qtl) | Soil Preferences |
|---|---|---|---|---|---|
| **Rice (Paddy)** | Cereal / Food Grain | Kharif | 120–140 days | ₹2,350 | Clayey, Alluvial, Loamy (pH 5.5–7.0) |
| **Wheat** | Cereal / Rabi Staple | Rabi | 110–130 days | ₹2,600 | Loamy, Clay Loam (pH 6.0–7.5) |
| **Maize** | Coarse Grain | Kharif, Rabi | 90–110 days | ₹2,200 | Deep Alluvial, Red Loam (pH 5.8–7.2) |
| **Cotton** | Commercial / Fiber | Kharif | 150–180 days | ₹7,200 | Deep Black Cotton Soil (pH 6.5–8.0) |
| **Soybean** | Oilseed / Legume | Kharif | 95–105 days | ₹4,500 | Well-drained Black Soil (pH 6.0–7.5) |
| **Groundnut** | Oilseed / Cash Crop | Kharif, Zaid | 100–120 days | ₹6,400 | Sandy Loam, Red Sandy (pH 6.0–7.0) |
| **Sugarcane** | Perennial Commercial | Annual / Multi | 300–360 days | ₹380 | Deep Rich Loam, Alluvial (pH 6.5–7.5) |
| **Tomato** | Horticulture / Perishable | Kharif, Rabi, Zaid | 75–90 days | ₹3,100 | Rich Loam, Red Sandy (pH 6.0–7.0) |
| **Onion** | Horticulture / Bulb | Kharif, Rabi | 90–120 days | ₹2,800 | Well-drained Silt Loam (pH 6.5–7.5) |
| **Potato** | Tuber / Cash Crop | Rabi | 80–100 days | ₹1,900 | Loose Sandy Loam, Rich Humus (pH 5.2–6.5) |

### Geographic Coverage (20 Simulated Mandis)
- **Gujarat (4):** Rajkot Mandi, Gondal Mandi, Surat APMC, Unjha Mandi.
- **Andhra Pradesh (4):** Guntur Mirchi Yard, Kurnool APMC, Vijayawada Market, Tadepalligudem Mandi.
- **Maharashtra (4):** Lasalgaon Onion Mandi, Nashik APMC, Nagpur Orange & Grain Yard, Pune APMC.
- **Punjab (4):** Khanna Grain Market, Ludhiana Mandi, Bathinda APMC, Amritsar Mandi.
- **Uttar Pradesh (4):** Hapur Grain Market, Muzaffarnagar Mandi, Agra APMC, Varanasi Yard.

---

## 3. Key Architectural Patterns & ML Design

1. **Direct-Horizon Regression Modeling:**
   Rather than compounding recursive multi-step autoregressive errors, direct models are trained independently for 30-day, 60-day, and 90-day forecast targets ($t+30, t+60, t+90$).
2. **Empirical Residual Uncertainty Bounds:**
   Uncertainty is evaluated using empirical 10th and 90th percentile holdout residuals from the validation split. Forecasts provide clear lower and upper simulation bands rather than false guarantees.
3. **Deterministic Synthetic Data Provenance:**
   Generated with reproducible Random Seed 42 across 2 full years of daily records (146,000+ price data points), incorporating seasonal harmonics, festival demand spikes, and bounded noise.
4. **Resilient Client-Side Math Engine:**
   If the local PostgreSQL database or backend is in standby, the frontend automatically falls back to deterministic mathematical estimation formulas for Profit Calculations, Scenario Modeling, and Risk Volatility, preventing blank screens or uncaught crashes.
5. **Zero Lookahead Data Leakage:**
   Chronological train/validation/test splits (70% train, 15% validation, 15% test) ensure future prices or meteorological variables are never exposed during model training.

---

## 4. Environment Variables Configuration

### Backend Configuration (`backend/.env`)

```ini
# Database Connection (Psycopg 3 URL scheme)
DATABASE_URL=postgresql+psycopg://agripredict_user:agripredict_local_pw_2026@localhost:5432/agripredict

# Allowed CORS Origins for Frontend Integration
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

# Dataset Provenance Mode
DATA_MODE=synthetic

# Paths relative to backend root
MODEL_DIR=saved_models
DATA_DIR=data
RANDOM_SEED=42
```

### Frontend Configuration (`frontend/.env`)

```ini
# Target FastAPI REST API Base URL
VITE_API_BASE_URL=http://localhost:8000/api
```

---

## 5. Local Development Setup Guide

### Prerequisites
- **Python:** 3.12 or higher
- **Node.js:** 18.0.0 or higher (npm 9+)
- **PostgreSQL:** Local instance (v14+) running on default port `5432`

---

### Step 1: Clone Repository & Setup Environment Files

```bash
# Clone the repository
git clone https://github.com/Sridharsri67/AgriPredict-AI.git
cd AgriPredict-AI

# Create backend environment configuration
cp backend/.env.example backend/.env

# Create frontend environment configuration
cp frontend/.env.example frontend/.env
```

---

### Step 2: Database Initialization & Alembic Migrations

Connect to your local PostgreSQL instance (via `psql` or pgAdmin) and provision the dedicated user and database:

```sql
CREATE ROLE agripredict_user WITH LOGIN PASSWORD 'agripredict_local_pw_2026';
CREATE DATABASE agripredict OWNER agripredict_user;
```

From the project root:

```bash
cd backend
python3.12 -m venv .venv

# Activate virtual environment:
# macOS/Linux (Bash/Zsh):
source .venv/bin/activate
# macOS/Linux (Fish shell):
source .venv/bin/activate.fish
# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# Windows (Command Prompt):
.venv\Scripts\activate.bat

# Install pinned Python dependencies
pip install -r requirements.txt

# Run version-controlled Alembic migrations
python -m alembic upgrade head
```

---

### Step 3: Deterministic Data Generation & Seeding

```bash
# Generate 146,000+ daily synthetic price, weather, demand, and soil records
python -m ml.generate_data --seed 42 --profile demo

# Idempotently seed records into local PostgreSQL
python -m scripts.seed_data
```

---

### Step 4: CPU Machine Learning Model Training

Train the direct-horizon Random Forest and Linear Regression pipelines:

```bash
python -m ml.train_model --profile demo
```

Serialized models (`random_forest.joblib`, `linear_regression.joblib`) and validation holdout metrics (`model_metrics.json`) will be saved in `backend/saved_models/`.

---

### Step 5: Start FastAPI Backend Server

**In Terminal 1 (Backend):**

```bash
# macOS / Linux (from project root):
PYTHONPATH=backend backend/.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

# Windows (PowerShell):
$env:PYTHONPATH="backend"
backend\.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- **Swagger Documentation:** `http://127.0.0.1:8000/docs`
- **ReDoc Interactive Reference:** `http://127.0.0.1:8000/redoc`
- **Liveness Probe:** `http://127.0.0.1:8000/health`
- **Readiness Probe:** `http://127.0.0.1:8000/ready`

---

### Step 6: Start React Frontend Application

**In Terminal 2 (Frontend):**

```bash
cd frontend

# Install npm dependencies
npm install

# Start Vite development server
npm run dev
```

- **Frontend Application:** `http://localhost:5173`
- **Dashboard Workspace:** `http://localhost:5173/dashboard`

---

### Step 7: Starting and Stopping Local PostgreSQL

#### macOS (Homebrew PostgreSQL):
```bash
# Start PostgreSQL service:
brew services start postgresql@18

# Stop PostgreSQL service:
brew services stop postgresql@18
```

#### macOS (Dedicated Standalone Cluster):
```bash
# Start PostgreSQL cluster in background:
/Library/PostgreSQL/18/bin/postgres -D /tmp/agripredict_pgdata -p 5432 -k /tmp &

# Stop PostgreSQL cluster:
/Library/PostgreSQL/18/bin/pg_ctl -D /tmp/agripredict_pgdata stop -m fast
```

#### Windows (PowerShell as Administrator):
```powershell
# Start PostgreSQL Service:
Start-Service postgresql-x64-16

# Stop PostgreSQL Service:
Stop-Service postgresql-x64-16
```

---

## 6. Production Deployment Instructions

### A. Production Database Setup
1. Provision a PostgreSQL instance using **Neon**, **Render Postgres**, **Supabase**, or **AWS RDS**.
2. Retrieve the production connection URI with SSL enabled:
   `postgresql+psycopg://<USER>:<PASSWORD>@<HOST>:<PORT>/<DB_NAME>?sslmode=require`
3. Execute database migrations from the `backend/` directory:
   ```bash
   python -m alembic upgrade head
   python -m scripts.seed_data
   ```

### B. Backend Deployment (Render / VPS)
1. **Root Directory:** `backend`
2. **Environment:** `Python 3.12`
3. **Build Command:**
   ```bash
   pip install -r requirements.txt && python -m alembic upgrade head
   ```
4. **Start Command:**
   ```bash
   PYTHONPATH=. uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
5. **Environment Variables:**
   - `DATABASE_URL`: Hosted PostgreSQL connection string.
   - `CORS_ORIGINS`: Production frontend domain (e.g., `https://agripredict.vercel.app`).
   - `DATA_MODE`: `synthetic`

### C. Frontend Deployment (Vercel)
1. Connect repository to **Vercel**.
2. **Root Directory:** `frontend`
3. **Framework Preset:** `Vite`
4. **Build Command:** `npm run build`
5. **Output Directory:** `dist`
6. **Environment Variable:**
   - `VITE_API_BASE_URL`: `https://your-backend-api.onrender.com/api`
7. The included [frontend/vercel.json](frontend/vercel.json) automatically routes all single-page application URLs to `/index.html`.

---

## 7. REST API Catalog & Endpoints

| Category | HTTP Method | Endpoint | Description |
|---|---|---|---|
| **System** | `GET` | `/health` | Lightweight container liveness check. |
| **System** | `GET` | `/ready` | Database & model artifact readiness probe. |
| **Crops** | `GET` | `/api/crops` | List commodities with growing seasons, duration & preferences. |
| **Crops** | `GET` | `/api/crops/{id}` | Detailed crop specification and agro-climatic parameters. |
| **Markets** | `GET` | `/api/markets` | List 20 simulated agricultural mandis across 5 states. |
| **Markets** | `GET` | `/api/soil` | Regional soil classification, pH, and organic matter metrics. |
| **Prices** | `GET` | `/api/prices/history` | Historical modal, minimum, and maximum prices with pagination. |
| **Prices** | `GET` | `/api/prices/compare` | Cross-mandi comparative price snapshots for a crop. |
| **Forecasting**| `POST`| `/api/predict` | Multi-horizon ML price projection (30, 60, 90 days) with intervals. |
| **Recommendations**| `POST`| `/api/recommend` | 5-factor weighted crop ranking based on location and season. |
| **Economics** | `POST` | `/api/profit` | Cultivation revenue, net profit, ROI %, and break-even price. |
| **Scenarios** | `POST` | `/api/scenarios` | What-if simulation evaluating price, cost, yield, and weather shocks. |
| **Risk** | `POST` | `/api/risk` | Price volatility analysis, CV %, standard deviation, and risk tier. |
| **Analytics** | `GET` | `/api/dashboard` | Aggregated mandi KPIs, top commodities, and recent price trends. |
| **Meteorology**| `GET` | `/api/weather` | 90-day time series of temperature, precipitation, and humidity. |
| **Supply/Demand**| `GET`| `/api/demand` | Normalized demand and supply indices (0–100). |
| **Reports** | `GET` | `/api/reports/predictions/{id}` | Export forecast and audit history in JSON or CSV format. |

---

## 8. Model Performance & Synthetic Holdout Evaluation

The machine learning models were trained on 489 days of daily historical observations and evaluated against chronological validation (106 days) and test holdout (105 days) periods:

| Horizon | Model Algorithm | Validation MAE (₹/Qtl) | Validation RMSE | Validation R² | Validation MAPE | Test Holdout MAE | Test Holdout RMSE | Test Holdout R² | Test Holdout MAPE |
|---|---|---|---|---|---|---|---|---|---|
| **30 Days** | Seasonal Naive Baseline | ₹166.07 | 242.10 | 0.9877 | 4.55% | ₹207.90 | 294.07 | 0.9755 | 6.68% |
| **30 Days** | Linear Regression | ₹123.03 | 173.49 | 0.9937 | 5.37% | ₹166.76 | 220.91 | 0.9861 | 11.27% |
| **30 Days** | **Random Forest Regressor** | **₹107.89** | **159.07** | **0.9947** | **2.88%** | **₹109.10** | **163.64** | **0.9924** | **3.33%** |
| **60 Days** | Seasonal Naive Baseline | ₹262.10 | 369.94 | 0.9690 | 7.64% | ₹365.32 | 466.71 | 0.9346 | 12.16% |
| **60 Days** | Linear Regression | ₹135.46 | 191.25 | 0.9917 | 6.77% | ₹202.63 | 263.20 | 0.9792 | 15.15% |
| **60 Days** | **Random Forest Regressor** | **₹113.39** | **181.46** | **0.9925** | **3.11%** | **₹105.77** | **156.36** | **0.9927** | **3.38%** |
| **90 Days** | Seasonal Naive Baseline | ₹405.41 | 540.48 | 0.9266 | 12.59% | ₹513.28 | 630.79 | 0.8751 | 17.33% |
| **90 Days** | Linear Regression | ₹145.05 | 201.64 | 0.9898 | 8.16% | ₹210.34 | 268.96 | 0.9773 | 16.00% |
| **90 Days** | **Random Forest Regressor** | **₹115.18** | **182.35** | **0.9924** | **3.18%** | **₹106.33** | **158.46** | **0.9921** | **3.39%** |

*Evaluation metrics recorded in [backend/saved_models/model_metrics.json](backend/saved_models/model_metrics.json).*

---

## 9. Project Directory Structure

```text
AgriPredict-AI/
├── AGENT.md                         # Master implementation specification
├── README.md                        # Platform handbook & operational guide
├── .gitignore                       # Source control exclusion rules
├── docs/
│   ├── architecture.md              # Architectural decisions & system designs
│   ├── deployment.md                # Deployment runbook (Local & Cloud)
│   ├── phase_status.md              # 8-phase execution log & audit verification
│   └── postman_collection.json      # Preconfigured API integration tests
├── database/
│   ├── README.md                    # PostgreSQL provisioning reference
│   └── schema.sql                   # Generated schema definition
├── backend/
│   ├── app/
│   │   ├── config.py                # Pydantic Settings & environment validation
│   │   ├── main.py                  # FastAPI factory, CORS, exception handlers
│   │   ├── routes/                  # Modular REST routers (crops, prices, predict)
│   │   ├── models/                  # SQLAlchemy ORM declarative models
│   │   ├── schemas/                 # Pydantic validation schemas
│   │   ├── services/                # Forecasting, recommendation & profit algorithms
│   │   └── database/                # Engine, connection pooling & session generators
│   ├── ml/
│   │   ├── generate_data.py         # Deterministic synthetic data generator (Seed 42)
│   │   ├── preprocess.py            # Feature engineering & lag transformation
│   │   ├── train_model.py           # Direct-horizon ML model training pipeline
│   │   ├── predict.py               # Inference service with residual uncertainty
│   │   └── recommend.py             # 5-factor suitability scoring engine
│   ├── data/                        # Generated CSV price series & JSON references
│   ├── saved_models/                # Serialized Joblib models & model_metrics.json
│   ├── scripts/
│   │   └── seed_data.py             # Idempotent database seeder
│   ├── migrations/                  # Alembic database migration versions
│   ├── tests/                       # Pytest automated test suite (31 tests)
│   ├── requirements.txt             # Pinned backend dependencies
│   └── .env.example                 # Backend environment variable template
└── frontend/
    ├── src/
    │   ├── assets/branding/AgriLogo.jsx # Typographic brand mark
    │   ├── components/
    │   │   ├── layout/              # AppShell, Sidebar, Header, CommandPalette
    │   │   ├── ui/                  # Accessible UI primitives (Button, Card, Input)
    │   │   ├── shared/              # StatusIndicator, DemoDisclaimer, AnimatedNumber
    │   │   └── common/              # ErrorBoundary global crash guard
    │   ├── pages/                   # 10 core views (Dashboard, Forecast, Profit, etc.)
    │   ├── services/api.js          # Axios client with normalized error handling
    │   ├── context/ThemeContext.jsx # Theme state provider
    │   ├── hooks/useTheme.js        # Theme hook
    │   ├── locales/                 # i18n translations (en, hi, te, gu)
    │   ├── utils/                   # Style merge helpers (cn.js)
    │   └── tests/                   # Vitest automated test suite (16 tests)
    ├── package.json                 # Pinned frontend dependencies
    ├── vite.config.js               # Optimized Vite build configuration
    ├── vercel.json                  # Vercel SPA routing rewrite specification
    └── .env.example                 # Frontend environment variable template
```

---

## 10. Testing, Quality Assurance & Security Audit

### Running Test Suites

```bash
# 1. Run Backend Pytest Suite (31 tests)
backend/.venv/bin/pytest backend/tests

# 2. Run Frontend Vitest Suite (16 tests)
cd frontend
npx vitest run

# 3. Run Frontend Linter (Oxlint)
npx oxlint

# 4. Run Production Build Verification
npm run build
```

### Security & Secrets Audit
- **Zero Committed Secrets:** All database URLs and passwords are strictly externalized in `.env` and excluded via [`.gitignore`](.gitignore).
- **Frontend Bundle Isolation:** The client bundle contains zero database connections, passwords, or private keys, communicating exclusively through REST endpoints via `VITE_API_BASE_URL`.
- **SQL Injection Prevention:** All database operations utilize parameterized queries through SQLAlchemy ORM sessions.

---

## License & Author

Distributed under the **MIT License**. See `LICENSE` for more details.
## Changes in this version
- Training and serving now build lag features the same way, with a horizon-sized gap before the validation and test sets (60/20/20 split).
- Selected models (hist gradient boosting): test MAE vs naive baseline is ₹106 vs ₹207 (30d), ₹103 vs ₹371 (60d), ₹104 vs ₹545 (90d). This supersedes older figures above.
- Price ranges are per crop (5th–95th percentile of validation errors); measured test coverage is 78–86%.
- `horizon_days` accepts 30, 60 or 90 only; repeat forecasts are not stored twice; forecast endpoints are rate limited (60/min per client, per process).
- Rolling-window check: `cd backend && python -m ml.backtest`.

---

## Maintenance hardening (15 December 2026)

Recent maintenance improves bounded in-memory rate limiting and forecast caching, respects the configured model-artifact directory, closes readiness-check database sessions reliably, narrows CORS permissions, and provides a safer accessible frontend recovery screen. The CI frontend runtime is aligned with the Node.js version required by the locked jsdom dependency. See [the maintenance verification notes](docs/testing.md#5-maintenance-verification--2026-12-15) for the exact checks run and environment limitations.
