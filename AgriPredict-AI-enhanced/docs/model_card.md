# Model Card: AgriPredict AI Harvest Price Forecasting Engine

## Model Details
- **Developer:** AgriPredict AI Team (PS-9 Prototype)
- **Model Type:** Multi-horizon Direct Regression Pipelines
- **Algorithms:** Random Forest Regressors, Linear Regression with OneHot/StandardScaler, and Seasonal Naive Baselines
- **Target Horizons:** 30 days, 60 days, and 90 days ahead
- **Framework:** Scikit-learn (CPU-only), Pandas, NumPy, Joblib
- **License / Usage:** Demonstration prototype for hackathon evaluation only.

---

## Intended Use & Non-Goals
- **Intended Use:** Assisting smallholder farmers, FPOs, and agricultural planners in exploring relative price trends, expected harvest prices, crop ranking, and financial break-even projections.
- **Non-Goals:** Real-world trading decisions, commercial commodity hedging, crop insurance claims, or production agronomic advice. All figures are based on deterministic synthetic demonstration data.

---

## Training Data & Leakage Prevention
- **Dataset:** Deterministic synthetic time series covering 10 crops across 20 APMC mandis over 2 years (146,000 price records).
- **Partitioning:** Strict chronological split:
  - **Train:** 70% of chronological dates (`2024-12-21` to `2026-04-23`)
  - **Validation:** 15% of chronological dates (`2026-04-24` to `2026-08-07`)
  - **Holdout Test:** 15% of chronological dates (`2026-08-08` to `2026-11-20`)
- **Leakage Controls:**
  - Rolling statistics and lag features use strictly historical prices shifted by $\ge 1$ day.
  - Future observed weather and demand are never included in test inputs.
  - Preprocessing scalers and encoders are fitted solely on training partitions.

---

## Model Selection & Evaluation Methodology
- **Metrics Tracked:**
  - **MAE (Mean Absolute Error):** Absolute error in INR per quintal (₹/q).
  - **RMSE (Root Mean Squared Error):** Penalty for large price deviations.
  - **R² Score:** Goodness-of-fit relative to simple mean.
  - **MAPE (Mean Absolute Percentage Error):** Relative percentage error on nonzero price targets.
- **Model Selection Criteria:** Lowest validation MAE among Random Forest, Linear Regression, and Seasonal Naive.
- **Uncertainty Bounds:** Empirical 10th and 90th percentile validation residuals per horizon, clamped to non-negative prices.

---

## Limitations & Failure Modes
- **Synthetic Ground Truth:** Synthetic data relationships are plausible approximations, not actual mandi dynamics.
- **Cold-Start Entities:** Unseen crops or mandis outside the trained set will fall back to baseline predictions.
- **Extreme Shocks:** Black-swan shocks beyond synthetic variance boundaries may cause extrapolation error.
- **Insufficient History:** Predictions require at least 30 consecutive days of historical prices.
