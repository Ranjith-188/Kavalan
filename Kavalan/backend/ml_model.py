from __future__ import annotations

from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor

MODEL_PATH = Path(__file__).resolve().parent / "data" / "rf_flood_model.joblib"

DRAINAGE_MAP = {"low": 0, "medium": 1, "high": 2}


def _generate_synthetic_data(samples: int = 800, random_state: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(random_state)

    rainfall = rng.uniform(20, 160, samples)
    tide = rng.uniform(0.8, 2.2, samples)
    soil = rng.uniform(35, 95, samples)
    elevation = rng.uniform(2, 15, samples)
    drainage_encoded = rng.integers(0, 3, samples)

    drainage_penalty = np.select(
        [drainage_encoded == 0, drainage_encoded == 1, drainage_encoded == 2],
        [2.0, 1.0, -0.2],
        default=0.0,
    )

    # Rule-shaped signal + controlled noise to approximate flood severity behavior.
    target = (
        0.035 * rainfall
        + 1.2 * tide
        + 0.03 * soil
        - 0.18 * elevation
        + drainage_penalty
        + rng.normal(0, 0.6, samples)
    )
    target = np.clip(target, 0, 10)

    return pd.DataFrame(
        {
            "rainfall_mm": rainfall,
            "tide_level_m": tide,
            "soil_moisture": soil,
            "elevation": elevation,
            "drainage_encoded": drainage_encoded,
            "severity": target,
        }
    )


def train_and_save_model(force_retrain: bool = False) -> Path:
    if MODEL_PATH.exists() and not force_retrain:
        return MODEL_PATH

    dataset = _generate_synthetic_data(samples=800)
    x = dataset[["rainfall_mm", "tide_level_m", "soil_moisture", "elevation", "drainage_encoded"]]
    y = dataset["severity"]

    model = RandomForestRegressor(
        n_estimators=220,
        max_depth=12,
        random_state=42,
        min_samples_split=4,
    )
    model.fit(x, y)

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    return MODEL_PATH


def load_model() -> RandomForestRegressor:
    train_and_save_model(force_retrain=False)
    return joblib.load(MODEL_PATH)
