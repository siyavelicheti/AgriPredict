"""CPU-based Model Training and Evaluation Pipeline for AgriPredict AI.

Trains horizon-specific regression models (30, 60, 90 days), compares against
a seasonal naive benchmark, Linear Regression, Random Forest, and Histogram
Gradient Boosting, evaluates holdout performance, computes empirical residual
quantiles for uncertainty, and serializes deduplicated artifacts.
"""

from pathlib import Path as _Path
DATA_PATH = str(_Path(__file__).resolve().parents[1] / "data")
SAVED_MODELS_PATH = str(_Path(__file__).resolve().parents[1] / "saved_models")
import argparse
import json
import os
import time
from datetime import datetime, timezone
import joblib

os.environ["MPLCONFIGDIR"] = "/tmp/matplotlib"
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from ml.preprocess import (
    load_raw_dataset,
    create_features_and_targets,
    chronological_split,
    FEATURE_COLUMNS,
)


def compute_metrics(y_true, y_pred):
    """Calculates MAE, RMSE, R2, and MAPE (for nonzero prices)."""
    mask = y_true > 0
    y_t = y_true[mask]
    y_p = y_pred[mask]

    mae = float(mean_absolute_error(y_t, y_p))
    rmse = float(np.sqrt(mean_squared_error(y_t, y_p)))
    r2 = float(r2_score(y_t, y_p))
    mape = float(np.mean(np.abs((y_t - y_p) / y_t)) * 100.0)

    return {
        "mae": round(mae, 2),
        "rmse": round(rmse, 2),
        "r2": round(r2, 4),
        "mape": round(mape, 2),
        "samples": int(len(y_t))
    }


def build_pipeline(model):
    """Builds an end-to-end Pipeline with preprocessing and estimator."""
    categorical_features = ["crop_id", "market_id"]
    numeric_features = [col for col in FEATURE_COLUMNS if col not in categorical_features]

    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore", sparse_output=False), categorical_features),
            ("num", StandardScaler(), numeric_features)
        ]
    )

    return Pipeline([
        ("preprocessor", preprocessor),
        ("regressor", model)
    ])


def train_and_evaluate(data_dir: str = DATA_PATH, output_dir: str = SAVED_MODELS_PATH, profile: str = "demo"):
    start_time = time.time()
    os.makedirs(output_dir, exist_ok=True)

    print("Step 1: Loading raw dataset and engineering features...")
    raw_df = load_raw_dataset(data_dir)
    featured_df = create_features_and_targets(raw_df)
    print(f"  Dataset prepared: {len(featured_df):,} feature rows.")

    print("Step 2: Performing strict chronological split (60/20/20 with a horizon-sized gap)...")
    train_df, val_df, test_df, split_info = chronological_split(featured_df, train_ratio=0.60, val_ratio=0.20)
    print(f"  Train: {len(train_df):,} rows | Val: {len(val_df):,} rows | Test: {len(test_df):,} rows")

    horizons = [30, 60, 90]
    metrics_summary = {
        "model_version": f"v1.1.0-{int(time.time())}",
        "profile": profile,
        "training_timestamp": datetime.now(timezone.utc).isoformat(),
        "split_info": split_info,
        "horizons": {}
    }

    test_predictions_plot = {}

    for h in horizons:
        target_col = f"target_{h}"
        print(f"\n================ Training Horizon: {h} Days ================")

        gap = pd.Timedelta(days=h)
        tr = train_df[train_df["price_date"] < val_df["price_date"].min() - gap].dropna(subset=[target_col])
        va = val_df[val_df["price_date"] < test_df["price_date"].min() - gap].dropna(subset=[target_col])
        te = test_df.dropna(subset=[target_col])

        X_train, y_train = tr[FEATURE_COLUMNS], tr[target_col]
        X_val, y_val = va[FEATURE_COLUMNS], va[target_col]
        X_test, y_test = te[FEATURE_COLUMNS], te[target_col]

        # 1. Baseline: Seasonal Naive
        baseline_val_metrics = compute_metrics(y_val.values, va["modal_price"].values)
        baseline_test_metrics = compute_metrics(y_test.values, te["modal_price"].values)

        # 2. Linear Regression
        lr_pipe = build_pipeline(LinearRegression())
        lr_pipe.fit(X_train, y_train)
        lr_val_pred = lr_pipe.predict(X_val)
        lr_test_pred = lr_pipe.predict(X_test)
        lr_val_metrics = compute_metrics(y_val.values, lr_val_pred)
        lr_test_metrics = compute_metrics(y_test.values, lr_test_pred)

        # 3. Random Forest Regressor
        n_trees = 40 if profile == "demo" else 60
        rf = RandomForestRegressor(
            n_estimators=n_trees,
            max_depth=12,
            min_samples_leaf=4,
            random_state=42,
            n_jobs=2
        )
        rf_pipe = build_pipeline(rf)
        rf_pipe.fit(X_train, y_train)
        rf_val_pred = rf_pipe.predict(X_val)
        rf_test_pred = rf_pipe.predict(X_test)
        rf_val_metrics = compute_metrics(y_val.values, rf_val_pred)
        rf_test_metrics = compute_metrics(y_test.values, rf_test_pred)

        # 4. Histogram Gradient Boosting Regressor (fast, compact CPU model)
        hgb = HistGradientBoostingRegressor(
            max_iter=120 if profile == "demo" else 200,
            max_depth=8,
            learning_rate=0.06,
            random_state=42
        )
        hgb_pipe = build_pipeline(hgb)
        hgb_pipe.fit(X_train, y_train)
        hgb_val_pred = hgb_pipe.predict(X_val)
        hgb_test_pred = hgb_pipe.predict(X_test)
        hgb_val_metrics = compute_metrics(y_val.values, hgb_val_pred)
        hgb_test_metrics = compute_metrics(y_test.values, hgb_test_pred)

        candidates = {
            "random_forest": (rf_pipe, rf_val_metrics, rf_test_metrics, rf_val_pred, rf_test_pred),
            "hist_gradient_boosting": (hgb_pipe, hgb_val_metrics, hgb_test_metrics, hgb_val_pred, hgb_test_pred),
            "linear_regression": (lr_pipe, lr_val_metrics, lr_test_metrics, lr_val_pred, lr_test_pred)
        }
        best_name = min(candidates.keys(), key=lambda k: candidates[k][1]["mae"])
        best_pipe, best_val_m, best_test_m, best_val_pred, best_test_pred = candidates[best_name]

        residuals = y_val.values - best_val_pred
        residual_q10 = float(np.percentile(residuals, 10))
        residual_q90 = float(np.percentile(residuals, 90))

        lower_test = best_test_pred + residual_q10
        upper_test = best_test_pred + residual_q90
        rel = pd.Series((y_val.values - best_val_pred) / best_val_pred, index=va["crop_id"].values)
        by_crop = {str(int(c)): {"q10": float(g.quantile(0.05)), "q90": float(g.quantile(0.95))}
                   for c, g in rel.groupby(level=0)}
        lower_test = best_test_pred * (1 + te["crop_id"].map(lambda c: by_crop[str(int(c))]["q10"]).values)
        upper_test = best_test_pred * (1 + te["crop_id"].map(lambda c: by_crop[str(int(c))]["q90"]).values)
        coverage = float(np.mean((y_test.values >= lower_test) & (y_test.values <= upper_test)) * 100.0)

        # Save deduplicated artifacts (no duplicate best_model_h*.joblib copy)
        joblib.dump(rf_pipe, os.path.join(output_dir, f"random_forest_h{h}.joblib"), compress=3)
        joblib.dump(hgb_pipe, os.path.join(output_dir, f"hist_gradient_boosting_h{h}.joblib"), compress=3)
        joblib.dump(lr_pipe, os.path.join(output_dir, f"linear_regression_h{h}.joblib"), compress=3)

        metrics_summary["horizons"][str(h)] = {
            "selected_model": best_name,
            "model_filename": f"{best_name}_h{h}.joblib",
            "baseline_metrics": {"val": baseline_val_metrics, "test": baseline_test_metrics},
            "linear_regression_metrics": {"val": lr_val_metrics, "test": lr_test_metrics},
            "random_forest_metrics": {"val": rf_val_metrics, "test": rf_test_metrics},
            "hist_gradient_boosting_metrics": {"val": hgb_val_metrics, "test": hgb_test_metrics},
            "test_evaluation": best_test_m,
            "improvement_over_baseline_pct": round(100 * (1 - best_test_m["mae"] / baseline_test_metrics["mae"]), 1),
            "uncertainty": {
                "residual_q10": round(residual_q10, 2),
                "residual_q90": round(residual_q90, 2),
                "by_crop": by_crop,
                "holdout_coverage_pct": round(coverage, 2)
            }
        }

        test_predictions_plot[h] = {
            "y_true": y_test.values[:200],
            "y_pred": best_test_pred[:200]
        }

    metrics_path = os.path.join(output_dir, "model_metrics.json")
    with open(metrics_path, "w", encoding="utf-8") as f:
        json.dump(metrics_summary, f, indent=2)

    fig, axes = plt.subplots(1, 3, figsize=(16, 5))
    for idx, h in enumerate(horizons):
        ax = axes[idx]
        yt = test_predictions_plot[h]["y_true"]
        yp = test_predictions_plot[h]["y_pred"]
        ax.scatter(yt, yp, alpha=0.4, color="#1b4332", edgecolors="none", s=25)
        min_v = min(np.min(yt), np.min(yp))
        max_v = max(np.max(yt), np.max(yp))
        ax.plot([min_v, max_v], [min_v, max_v], color="#d97706", linestyle="--", linewidth=1.5, label="Perfect Fit")
        h_metrics = metrics_summary["horizons"][str(h)]["test_evaluation"]
        ax.set_title(f"{h}-Day Forecast (R²: {h_metrics['r2']:.2f}, MAE: ₹{h_metrics['mae']:.1f})")
        ax.set_xlabel("Actual Price (₹/quintal)")
        ax.set_ylabel("Predicted Price (₹/quintal)")
        ax.legend()
        ax.grid(True, linestyle=":", alpha=0.6)

    plt.tight_layout()
    plt.savefig(os.path.join(output_dir, "evaluation_plot.png"), dpi=120)
    plt.close()
    print(f"Training completed in {time.time() - start_time:.1f}s.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="AgriPredict CPU Model Training")
    parser.add_argument("--profile", type=str, choices=["demo", "full"], default="demo")
    parser.add_argument("--data-dir", type=str, default=DATA_PATH)
    parser.add_argument("--output-dir", type=str, default=SAVED_MODELS_PATH)
    args = parser.parse_args()
    train_and_evaluate(data_dir=args.data_dir, output_dir=args.output_dir, profile=args.profile)
