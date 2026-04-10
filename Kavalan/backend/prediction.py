from __future__ import annotations

from typing import Any

import numpy as np

try:
    from .ml_model import DRAINAGE_MAP, load_model
except ImportError:  # Supports running scripts directly from backend/
    from ml_model import DRAINAGE_MAP, load_model

_MODEL = load_model()


def calculate_risk_score(
    ward: dict[str, Any],
    rainfall_mm: float,
    tide_level_m: float,
    soil_moisture_pct: float,
) -> int:
    score = 0

    if rainfall_mm > 100:
        score += 4
    elif rainfall_mm > 60:
        score += 2
    elif rainfall_mm > 30:
        score += 1

    if ward["elevation_m"] < 5:
        score += 3
    elif ward["elevation_m"] < 10:
        score += 1

    if ward["drain_capacity"] == "low":
        score += 2
    elif ward["drain_capacity"] == "medium":
        score += 1

    if soil_moisture_pct > 80:
        score += 2
    elif soil_moisture_pct > 60:
        score += 1

    if tide_level_m > 1.5:
        score += 1

    return min(score, 10)


def ml_risk_prediction(
    ward: dict[str, Any],
    rainfall_mm: float,
    tide_level_m: float,
    soil_moisture_pct: float,
) -> float:
    drainage_encoded = DRAINAGE_MAP.get(ward["drain_capacity"], 1)

    features = np.array(
        [[rainfall_mm, tide_level_m, soil_moisture_pct, ward["elevation_m"], drainage_encoded]]
    )
    prediction = float(_MODEL.predict(features)[0])
    return float(np.clip(prediction, 0, 10))


def hybrid_risk_score(
    ward: dict[str, Any],
    rainfall_mm: float,
    tide_level_m: float,
    soil_moisture_pct: float,
) -> tuple[int, int, float]:
    rule_score = calculate_risk_score(ward, rainfall_mm, tide_level_m, soil_moisture_pct)
    ml_score = ml_risk_prediction(ward, rainfall_mm, tide_level_m, soil_moisture_pct)
    final_score = int(round(0.7 * rule_score + 0.3 * ml_score))
    final_score = int(np.clip(final_score, 0, 10))
    return final_score, rule_score, ml_score
