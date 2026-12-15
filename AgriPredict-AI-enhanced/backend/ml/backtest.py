"""Rolling-window check: python -m ml.backtest (after ml.generate_data)."""
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from ml.preprocess import FEATURE_COLUMNS, create_features_and_targets, load_raw_dataset
from ml.train_model import build_pipeline

df = create_features_and_targets(load_raw_dataset())
dates = np.sort(df["price_date"].unique())
for h in (30, 60, 90):
    target = f"target_{h}"
    data = df.dropna(subset=[target])
    for back in (180, 120, 60):
        start = len(dates) - h - back
        train = data[data.price_date < dates[start] - pd.Timedelta(days=h)]
        test = data[(data.price_date >= dates[start]) & (data.price_date < dates[start + 60])]
        model = build_pipeline(RandomForestRegressor(n_estimators=40, max_depth=12, min_samples_leaf=4, random_state=42, n_jobs=-1))
        pred = model.fit(train[FEATURE_COLUMNS], train[target]).predict(test[FEATURE_COLUMNS])
        mae = np.abs(test[target] - pred).mean()
        naive = np.abs(test[target] - test["modal_price"]).mean()
        print(f"h={h} from {str(dates[start])[:10]}: MAE {mae:.1f} vs naive {naive:.1f}")
