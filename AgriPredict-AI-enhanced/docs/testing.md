# Testing Strategy & Acceptance Matrix — AgriPredict AI

> Automated and manual testing verification records for AgriPredict AI (PS-9).

---

## 1. Test Overview & Philosophy

AgriPredict AI implements a multi-tier testing strategy across data generation, relational persistence, machine learning inference, REST API contracts, and user interface responsiveness:

1. **Deterministic Data Tests:** Verify reproducibility of synthetic generation across seeds, date windows, and profiles.
2. **Database Integrity Tests:** Validate schema migrations, check constraints, foreign keys, and idempotent upserts.
3. **Machine Learning Pipeline Tests:** Validate chronological splitting, zero future leakage, positive prediction outputs, and empirical uncertainty interval coverage.
4. **API Integration Tests:** Verify response envelopes, HTTP status codes (200, 400, 404, 422, 503), error formats, and persistence of predictions.
5. **Frontend Tests & Linting:** Verify zero TypeScript files, zero lint errors, component mounting, route rendering, and production bundling.

---

## 2. Automated Test Matrix

| Test Suite | Module | Total Tests | Passed | Failed | Status | Evidence / Notes |
|---|---|---|---|---|---|---|
| **Backend Health** | `backend/tests/test_health.py` | 2 | 2 | 0 | **PASS** | `/health` (200 OK) and `/ready` (DB + ML check) |
| **Database Integrity** | `backend/tests/test_database.py` | 6 | 6 | 0 | **PASS** | Crops, markets, prices, weather, demand, soil integrity |
| **Machine Learning** | `backend/tests/test_ml.py` | 8 | 8 | 0 | **PASS** | Preprocessing, 30/60/90d predictions, recommendation scoring, risk |
| **REST API Routes** | `backend/tests/test_api.py` | 15 | 15 | 0 | **PASS** | Crops, markets, prices history & compare, predict, recommend, profit, scenarios, risk, dashboard, CSV export |
| **Frontend Smoke & UI** | `frontend/src/tests/App.test.jsx` | 2 | 2 | 0 | **PASS** | Brand text, demo disclaimer banner, navigation routes |
| **Frontend Linter** | `npm run lint` (Oxlint) | 28 files | 28 | 0 | **PASS** | 0 errors across 104 rules |
| **Frontend Production Build** | `npm run build` (Vite) | 1 bundle | 1 | 0 | **PASS** | Built in 461ms, 23.2kB CSS, 968.4kB JS |
| **Total Automated** | | **33** | **33** | **0** | **PASS** | **100% test pass rate** |

---

## 3. How to Run Automated Tests

### 3.1 Backend Test Execution
```bash
# Ensure local PostgreSQL is running and models are trained
PYTHONPATH=backend backend/.venv/bin/pytest backend/tests/ -v
```

Expected output:
```text
31 passed in 2.15s
```

### 3.2 Frontend Test Execution
```bash
cd frontend
npm test
```

Expected output:
```text
✓ src/tests/App.test.jsx (2 tests)
Test Files  1 passed (1)
Tests  2 passed (2)
```

### 3.3 Frontend Lint & Build
```bash
cd frontend
npm run lint
npm run build
```

---

## 4. Manual Verification Checklist

- [x] **Database Seed Idempotence:** Running `python -m scripts.seed_data` twice produces identical row counts with zero duplicate key exceptions.
- [x] **Backend Lifespan Readiness:** Calling `GET /ready` returns `status: "ready"`, `database: "connected"`, and `ml_models: "loaded"`.
- [x] **Prediction Persistence:** Calling `POST /api/predict` saves an audit record to the `predictions` table and returns a unique `prediction_id`.
- [x] **CSV Audit Export:** Calling `GET /api/reports/predictions/{id}?format=csv` downloads a structured CSV report containing the demo disclaimer and escaped fields.
- [x] **5-Factor Suitability Scoring:** Verifying that factor weights (35% profit, 20% demand, 15% weather, 15% soil, 15% stability) sum to 1.0 and ranks match score order.
- [x] **What-If Sensitivity:** Sliders dynamically recalculate revenue, expenses, net margins, ROI %, and break-even points in real time.
- [x] **Inter-Mandi Comparison:** Table sorts mandis by modal price, highlighting highest and lowest price locations.
- [x] **Multilingual Switching:** Language toggle changes UI strings across English, Hindi, Telugu, and Gujarati with instant local state persistence.
- [x] **Theme Switching:** Dark and light modes toggle cleanly and persist across page reloads.
- [x] **No Secrets Committed:** Git status confirms `.env` is ignored and only `.env.example` templates exist in source control.

---

## 5. Maintenance verification — 2026-12-15

The following hardening changes were added after the original verification record:

- Bounded the per-process forecast rate limiter to 10,000 client keys and added a `Retry-After` header for HTTP 429 responses.
- Added automated tests for request throttling and client-key eviction (`backend/tests/test_rate_limit.py`).
- Bounded forecast result caching to 2,048 entries, applied TTL expiry, and deep-copied cached payloads before returning them.
- Resolved relative `MODEL_DIR` values from the backend directory so launch location does not silently change the model path.
- Readiness now requires all three supported model horizons (30, 60 and 90 days), rather than reporting ready when only one model is present.
- Ensured readiness checks close their database session and narrowed CORS to the API's current GET/POST/OPTIONS usage without credentialed cross-origin requests.
- Replaced the raw exception message on the frontend error screen with a recoverable, accessible message.
- Aligned GitHub Actions and the declared frontend engine with jsdom 31's Node.js requirement (Node 22.22.2 or newer).

### Verification performed in this workspace

| Check | Result |
|---|---|
| Python compile check (`compileall`) | Passed |
| New rate-limiter and model-readiness tests | 4 passed (6 scikit-learn artifact-version warnings because the workspace has 1.8.0 while project requirements pin 1.9.1) |
| Full backend suite | Blocked during collection: `psycopg` is not installed in this environment; package installation could not reach the package index |
| Frontend lint, Vitest and production build | Not run: `npm ci` timed out while fetching dependencies; partial `node_modules` did not contain Oxlint |

The earlier test matrix above records the prior project's reported verification. It is not evidence that the full suite was rerun during this maintenance pass. Run the full commands in a dependency-enabled environment before release.
