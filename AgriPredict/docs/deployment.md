# Deployment & Local Operations Guide — AgriPredict AI

> Detailed instructions for running AgriPredict AI locally and deploying for demonstration.

---

## 1. Local Run Architecture

AgriPredict AI is configured to run fully locally without any external cloud service or paid API dependencies:

- **Database:** Local PostgreSQL running on port `5432`.
- **Backend:** FastAPI ASGI app running via Uvicorn on `http://127.0.0.1:8000`.
- **Frontend:** React SPA served via Vite on `http://localhost:5173`.
- **ML Models:** CPU-trained Joblib pipelines residing in `backend/saved_models/`.

---

## 2. Step-by-Step Local Setup

### Step 1: PostgreSQL Setup
Ensure PostgreSQL 14+ is installed and running locally:

```sql
-- Connect via psql or pgAdmin as admin
CREATE ROLE agripredict_user WITH LOGIN PASSWORD 'YOUR_STRONG_PASSWORD';
CREATE DATABASE agripredict OWNER agripredict_user;
```

### Step 2: Backend Setup
```bash
cd backend

# Create virtual environment with Python 3.12
python3.12 -m venv .venv
source .venv/bin/activate    # Windows: .venv\Scripts\Activate.ps1

# Install pinned dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Verify DATABASE_URL matches your local PostgreSQL credentials

# Run database schema migrations
python -m alembic upgrade head

# Generate deterministic synthetic data (10 crops, 20 mandis, 2 years)
python -m ml.generate_data --seed 42 --profile demo

# Idempotently seed database
python -m scripts.seed_data

# Train CPU regression pipelines for 30/60/90-day horizons
python -m ml.train_model --profile demo

# Start the FastAPI dev server
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Backend will be available at:
- Swagger Documentation: `http://127.0.0.1:8000/docs`
- Health Probe: `http://127.0.0.1:8000/health`
- Readiness Probe: `http://127.0.0.1:8000/ready`

### Step 3: Frontend Setup
In a new terminal:

```bash
cd frontend

# Install npm packages
npm install

# Configure environment
cp .env.example .env
# VITE_API_BASE_URL=http://localhost:8000/api

# Start Vite dev server
npm run dev
```

Frontend will be available at:
- Dashboard: `http://localhost:5173/dashboard`

---

## 3. Environment Variables Reference

### Backend (`backend/.env`)
| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `postgresql+psycopg://agripredict_user:...@localhost:5432/agripredict` | PostgreSQL connection string using Psycopg 3 |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed frontend origins |
| `DATA_MODE` | `synthetic` | Dataset provenance flag |
| `MODEL_DIR` | `saved_models` | Directory holding serialized Joblib pipelines |
| `DATA_DIR` | `data` | Directory holding generated CSV and JSON datasets |
| `RANDOM_SEED` | `42` | Deterministic random seed |

### Frontend (`frontend/.env`)
| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Target backend REST API base URL |

---

## 4. Optional Cloud Deployment

### Frontend on Vercel
1. Set the Root Directory to `frontend`.
2. Framework Preset: `Vite`.
3. Build Command: `npm run build`.
4. Output Directory: `dist`.
5. Environment Variable: `VITE_API_BASE_URL` pointing to your hosted FastAPI URL.
6. The included `frontend/vercel.json` ensures client-side routing rewrites (`"destination": "/index.html"`).

### Backend on Render / Fly.io / VPS
1. Environment: Python 3.12.
2. Build Command: `pip install -r backend/requirements.txt && python -m alembic upgrade head && python -m ml.train_model --profile demo`.
3. Start Command: `PYTHONPATH=backend uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
4. PostgreSQL: Connect to a managed PostgreSQL database via the `DATABASE_URL` environment variable.
