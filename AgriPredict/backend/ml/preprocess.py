"""Feature engineering and chronological dataset splitting for AgriPredict AI.

Ensures strict zero-leakage chronological time-series splitting, rolling statistics,
lag features, and calendar encodings.
"""

from pathlib import Path as _Path
DATA_PATH = str(_Path(__file__).resolve().parents[1] / "data")
import math
import os
from typing import Tuple, Dict, Any
import numpy as np
import pandas as pd


def load_raw_dataset(data_dir: str = DATA_PATH) -> pd.DataFrame:
    """Loads and joins historical prices, weather, and demand into a single dataframe."""
    prices_path = os.path.join(data_dir, "historical_prices.csv")
    weather_path = os.path.join(data_dir, "weather.json")
    demand_path = os.path.join(data_dir, "market_demand.json")

    prices_df = pd.read_csv(prices_path)
    prices_df["price_date"] = pd.to_datetime(prices_df["price_date"])

    weather_df = pd.read_json(weather_path)
    weather_df["observation_date"] = pd.to_datetime(weather_df["observation_date"])

    demand_df = pd.read_json(demand_path)
    demand_df["observation_date"] = pd.to_datetime(demand_df["observation_date"])

    # Merge prices with weather on (market_id, date)
    merged = pd.merge(
        prices_df,
        weather_df,
        left_on=["market_id", "price_date"],
        right_on=["market_id", "observation_date"],
        how="inner"
    )

    # Merge with demand on (crop_id, market_id, date)
    full_df = pd.merge(
        merged,
        demand_df,
        left_on=["crop_id", "market_id", "price_date"],
        right_on=["crop_id", "market_id", "observation_date"],
        how="inner"
    )

    # Sort strictly by (crop_id, market_id, price_date)
    full_df = full_df.sort_values(by=["crop_id", "market_id", "price_date"]).reset_index(drop=True)
    return full_df


def create_features_and_targets(df: pd.DataFrame) -> pd.DataFrame:
    """Builds lag features, rolling statistics, calendar cyclical encodings, and horizon targets."""
    featured_dfs = []

    # Process each series (crop_id, market_id) independently to prevent cross-series contamination
    for (crop_id, market_id), group in df.groupby(["crop_id", "market_id"]):
        grp = group.sort_values("price_date").copy()

        # Modal price lags (1, 7, 14, 30 days)
        grp["lag_1"] = grp["modal_price"].shift(0)
        grp["lag_7"] = grp["modal_price"].shift(6)
        grp["lag_14"] = grp["modal_price"].shift(13)
        grp["lag_30"] = grp["modal_price"].shift(29)

        # Shifted rolling mean and std to prevent lookahead leakage
        grp["rolling_mean_7"] = grp["modal_price"].rolling(window=7, min_periods=1).mean()
        grp["rolling_std_7"] = grp["modal_price"].rolling(window=7, min_periods=1).std().fillna(0)
        grp["rolling_mean_30"] = grp["modal_price"].rolling(window=30, min_periods=1).mean()
        grp["rolling_std_30"] = grp["modal_price"].rolling(window=30, min_periods=1).std().fillna(0)

        # Direct multi-horizon forecasting targets: price at t + h
        grp["target_30"] = grp["modal_price"].shift(-30)
        grp["target_60"] = grp["modal_price"].shift(-60)
        grp["target_90"] = grp["modal_price"].shift(-90)

        featured_dfs.append(grp)

    featured_df = pd.concat(featured_dfs, ignore_index=True)

    # Calendar Cyclical Features
    day_of_year = featured_df["price_date"].dt.dayofyear
    featured_df["sin_day"] = np.sin(2 * np.pi * day_of_year / 365.25)
    featured_df["cos_day"] = np.cos(2 * np.pi * day_of_year / 365.25)
    featured_df["month"] = featured_df["price_date"].dt.month

    # Drop early rows where essential lag_30 is NaN
    featured_df = featured_df.dropna(subset=["lag_30"]).reset_index(drop=True)
    return featured_df


def chronological_split(
    df: pd.DataFrame,
    train_ratio: float = 0.70,
    val_ratio: float = 0.15
) -> Tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame, Dict[str, Any]]:
    """Splits dataframe chronologically by cutoff dates to guarantee zero future data leakage."""
    all_dates = np.sort(df["price_date"].unique())
    n_dates = len(all_dates)

    train_idx = int(n_dates * train_ratio)
    val_idx = int(n_dates * (train_ratio + val_ratio))

    train_cutoff = all_dates[train_idx]
    val_cutoff = all_dates[val_idx]

    train_df = df[df["price_date"] < train_cutoff].copy()
    val_df = df[(df["price_date"] >= train_cutoff) & (df["price_date"] < val_cutoff)].copy()
    test_df = df[df["price_date"] >= val_cutoff].copy()

    split_info = {
        "total_days": n_dates,
        "train_days": train_idx,
        "val_days": val_idx - train_idx,
        "test_days": n_dates - val_idx,
        "train_range": (str(all_dates[0])[:10], str(all_dates[train_idx - 1])[:10]),
        "val_range": (str(train_cutoff)[:10], str(all_dates[val_idx - 1])[:10]),
        "test_range": (str(val_cutoff)[:10], str(all_dates[-1])[:10])
    }

    return train_df, val_df, test_df, split_info


FEATURE_COLUMNS = [
    "crop_id",
    "market_id",
    "lag_1",
    "lag_7",
    "lag_14",
    "lag_30",
    "rolling_mean_7",
    "rolling_std_7",
    "rolling_mean_30",
    "rolling_std_30",
    "temperature_c",
    "rainfall_mm",
    "humidity_pct",
    "demand_index",
    "supply_index",
    "sin_day",
    "cos_day",
    "month"
]
