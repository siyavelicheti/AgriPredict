# AgriPredict AI — REST API Documentation

Base URL: `http://localhost:8000`
API Prefix: `/api`
Interactive Swagger Docs: `http://localhost:8000/docs`
ReDoc Specification: `http://localhost:8000/redoc`

All endpoints return data adhering to the demonstration metadata envelope:
```json
{
  "data": { ... },
  "meta": {
    "data_mode": "synthetic",
    "disclaimer": "Demonstration only; not a real market forecast.",
    "timestamp": "2026-11-28T..."
  }
}
```

---

## Endpoint Summary Table

| Method | Endpoint | Query / Body Parameters | Response Summary |
|---|---|---|---|
| `GET` | `/health` | None | API process liveness check |
| `GET` | `/ready` | None | Database connection and ML model readiness (503 if down) |
| `GET` | `/api/crops` | `season` (optional) | List of 10 crops, durations, soil & weather preferences |
| `GET` | `/api/markets` | `state`, `district` (optional) | 20 simulated APMC mandis across 5 states |
| `GET` | `/api/prices/history` | `crop_id`, `market_id`, `start_date`, `end_date`, `page`, `limit` | Time-series daily prices (min, max, modal) |
| `GET` | `/api/prices/compare` | `crop_id`, `date` (optional), `state` (optional) | Cross-mandi price snapshots and demand indices |
| `POST` | `/api/predict` | `{"crop_id": 1, "market_id": 1, "horizon_days": 30}` | ML forecast point, uncertainty interval, model version |
| `GET` | `/api/predictions` | `crop_id`, `market_id`, `page`, `limit` | Persisted forecast history |
| `GET` | `/api/reports/predictions/{id}` | `format=json` or `format=csv` | Audit forecast report download with demo notice |
| `POST` | `/api/recommend` | `{"market_id": 1, "season": "Kharif", "acres": 5.0}` | Ranked crops with 5-factor normalized suitability scores |
| `GET` | `/api/weather` | `market_id`, `start_date`, `end_date`, `limit` | Daily temperature, rainfall, and humidity series |
| `GET` | `/api/soil` | `market_id` | Regional soil classification, texture, and pH |
| `GET` | `/api/demand` | `crop_id`, `market_id`, `limit` | Normalized demand and supply arrivals indices |
| `GET` | `/api/costs` | `crop_id`, `market_id`, `season`, `year` | Itemized cultivation expense per acre and average yield |
| `POST` | `/api/profit` | `{"acres": 5, "price_per_quintal": 2500, "yield_per_acre": 20, "cost_per_acre": 25000}` | Production, revenue, expenses, net profit, ROI, break-even |
| `POST` | `/api/scenarios` | Baseline params + percentage changes + `weather_scenario` | What-if sensitivity simulation vs baseline |
| `POST` | `/api/risk` | `{"crop_id": 1, "market_id": 1, "window_days": 90}` | Price volatility, coefficient of variation, Low/Med/High risk |
| `GET` | `/api/dashboard` | `market_id` (optional) | High-level summary cards, price trends, top crops |
| `GET` | `/api/model/metrics` | None | Synthetic holdout test set MAE, RMSE, R², MAPE, sample counts |
