import json

import joblib
from sklearn.dummy import DummyRegressor

from ml.predict import ForecastEngine


def write_model_artifacts(directory, horizons):
    metrics = {"model_version": "test", "horizons": {}}
    for horizon in horizons:
        filename = f"test_model_h{horizon}.joblib"
        joblib.dump(DummyRegressor(), directory / filename)
        metrics["horizons"][str(horizon)] = {
            "selected_model": "test_model",
            "model_filename": filename,
        }
    (directory / "model_metrics.json").write_text(json.dumps(metrics), encoding="utf-8")


def test_engine_is_ready_only_when_all_supported_horizons_are_loaded(tmp_path):
    write_model_artifacts(tmp_path, [30, 60, 90])

    engine = ForecastEngine(models_dir=str(tmp_path))

    assert engine.is_loaded is True
    assert sorted(engine.models) == [30, 60, 90]


def test_engine_is_not_ready_when_a_horizon_model_is_missing(tmp_path):
    write_model_artifacts(tmp_path, [30, 60])

    engine = ForecastEngine(models_dir=str(tmp_path))

    assert engine.is_loaded is False
    assert sorted(engine.models) == [30, 60]
