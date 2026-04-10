from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from twilio.rest import Client

TWILIO_ACCOUNT_SID = "ACd269a4cfb4fe620c6253c9af6ec3be5f"
TWILIO_AUTH_TOKEN = "4f84a7f735a9100876e7b4dd2d5b5c1b"
TWILIO_PHONE_NUMBER = "+15755732938"


try:
    from .prediction import hybrid_risk_score
except ImportError:  # Supports running with `uvicorn main:app --reload` inside backend/
    from prediction import hybrid_risk_score

DATA_DIR = Path(__file__).resolve().parent / "data"
WARD_DATA_PATH = DATA_DIR / "ward_data.json"
RAINFALL_DATA_PATH = DATA_DIR / "rainfall_data.csv"


def _load_wards() -> list[dict[str, Any]]:
    with WARD_DATA_PATH.open("r", encoding="utf-8") as file:
        wards = json.load(file)
    if len(wards) != 30:
        raise RuntimeError("Ward dataset must contain exactly 30 wards.")
    return wards


WARDS = _load_wards()
WARD_INDEX = {ward["id"]: ward for ward in WARDS}
RAINFALL_BASE = pd.read_csv(RAINFALL_DATA_PATH)

app = FastAPI(title="KAVALAN Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AlertTriggerRequest(BaseModel):
    ward_id: str
    phone_number: str | None = None


def _simulate_realtime(ward: dict[str, Any]) -> tuple[float, float, float]:
    baseline = RAINFALL_BASE.loc[RAINFALL_BASE["ward_number"] == ward["number"], "rainfall_mm"]
    base_rain = float(baseline.iloc[0]) if not baseline.empty else 60.0
    rainfall = float(np.clip(base_rain + np.random.uniform(-12, 12), 40, 100))
    tide_level = float(np.random.uniform(1.0, 2.0))
    soil_moisture = float(np.clip(45 + 0.45 * rainfall + np.random.uniform(-8, 8), 50, 90))
    return round(rainfall, 2), round(tide_level, 2), round(soil_moisture, 2)


def _risk_for_ward(ward: dict[str, Any], rainfall: float, tide_level: float, soil_moisture: float) -> int:
    final_score, _, _ = hybrid_risk_score(
        ward=ward,
        rainfall_mm=rainfall,
        tide_level_m=tide_level,
        soil_moisture_pct=soil_moisture,
    )
    return final_score


@app.get("/api/risk/all")
def get_all_risk() -> list[dict[str, Any]]:
    results = []
    for ward in WARDS:
        rainfall, tide_level, soil_moisture = _simulate_realtime(ward)
        risk_score = _risk_for_ward(ward, rainfall, tide_level, soil_moisture)
        results.append(
            {
                "ward_id": ward["id"],
                "name": ward["name"],
                "number": ward["number"],
                "risk_score": risk_score,
                "rainfall": rainfall,
                "soil_moisture": soil_moisture,
                "tide_level": tide_level,
                "shelters": ward["shelters"],
            }
        )
    return results


@app.get("/api/risk/{ward_id}/forecast")
def get_ward_forecast(ward_id: str) -> list[dict[str, Any]]:
    ward = WARD_INDEX.get(ward_id)
    if not ward:
        raise HTTPException(status_code=404, detail="Ward not found")

    hours = list(range(0, 72, 6))
    base_rainfall, base_tide, base_soil = _simulate_realtime(ward)
    forecast = []

    for hour in hours:
        wave = math.sin((hour / 66) * math.pi)
        rainfall = float(np.clip(base_rainfall + wave * 28 + np.random.uniform(-3, 3), 20, 140))
        soil = float(np.clip(base_soil + wave * 10 + np.random.uniform(-2, 2), 40, 95))
        tide = float(np.clip(base_tide + wave * 0.25 + np.random.uniform(-0.05, 0.05), 0.8, 2.2))
        risk_score = _risk_for_ward(ward, rainfall, tide, soil)
        forecast.append(
            {
                "hour": hour,
                "risk_score": risk_score,
                "rainfall": round(rainfall, 2),
            }
        )
    return forecast


@app.get("/api/ward/{ward_id}")
def get_ward(ward_id: str) -> dict[str, Any]:
    ward = WARD_INDEX.get(ward_id)
    if not ward:
        raise HTTPException(status_code=404, detail="Ward not found")
    return ward


@app.post("/api/alert/trigger")
def trigger_alert(payload: AlertTriggerRequest) -> dict[str, Any]:
    ward = WARD_INDEX.get(payload.ward_id)
    if not ward:
        raise HTTPException(status_code=404, detail="Ward not found")

    rainfall, tide_level, soil_moisture = _simulate_realtime(ward)
    risk_score = _risk_for_ward(ward, rainfall, tide_level, soil_moisture)
    
    is_triggered = risk_score >= 7
    if is_triggered:
        base_msg = f"Emergency alert issued for {ward['name']}. Activate evacuation protocol."
    else:
        base_msg = f"Alert threshold not met for {ward['name']}. Continue monitoring."

    sms_status = ""
    if payload.phone_number:
        try:
            client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
            message = client.messages.create(
                body=f"KAVALAN Alert System: {base_msg}",
                from_=TWILIO_PHONE_NUMBER,
                to=payload.phone_number
            )
            sms_status = f" SMS sent! (SID: {message.sid})"
        except Exception as e:
            sms_status = f" Failed to send SMS: {str(e)}"

    return {
        "ward_id": ward["id"],
        "risk_score": risk_score,
        "triggered": is_triggered,
        "message": base_msg + sms_status,
    }


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
