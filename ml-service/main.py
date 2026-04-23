from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import pandas as pd
import numpy as np
import joblib
from statsmodels.tsa.statespace.sarimax import SARIMAX
from datetime import datetime

from schemas import (
    DemandRequest,
    DemandResponse,
    ExpiryRiskRequest,
    ExpiryRiskResponse,
    AnomalyRequest,
    AnomalyResponse,
    FlaggedPoint
)
from utils.model_utils import train_expiry_risk_model, train_isolation_forest

app = FastAPI(title="MediTrack ML Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
MODEL_DIR = BASE_DIR / "models"


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/predict/demand", response_model=DemandResponse)
def predict_demand(payload: DemandRequest):
    try:
        data_path = DATA_DIR / "cleaned_pharma.csv"
        if not data_path.exists():
            raise HTTPException(status_code=422, detail="cleaned_pharma.csv not found")
        df = pd.read_csv(data_path)
        if "drug_name" not in df.columns or "datum" not in df.columns:
            raise HTTPException(status_code=422, detail="cleaned dataset missing columns")
        df["datum"] = pd.to_datetime(df["datum"])
        drug_df = df[df["drug_name"] == payload.drug_name].copy()
        if drug_df.empty:
            raise HTTPException(status_code=422, detail="drug_name not found")
        drug_df = drug_df.set_index("datum")
        series = drug_df["quantity_sold"].astype(float)
        model = SARIMAX(series, order=(1, 1, 1), seasonal_order=(1, 1, 1, 7))
        fitted = model.fit(disp=False)
        model_path = MODEL_DIR / f"sarima_{payload.drug_name}.joblib"
        MODEL_DIR.mkdir(parents=True, exist_ok=True)
        joblib.dump(fitted, model_path)
        forecast = fitted.get_forecast(steps=payload.periods)
        summary = forecast.summary_frame(alpha=0.05)
        summary = summary.reset_index()
        summary["datum"] = summary["index"].dt.strftime("%Y-%m-%d")
        response = []
        for _, row in summary.iterrows():
            response.append(
                {
                    "date": row["datum"],
                    "predicted": float(row["mean"]),
                    "lower_bound": float(row["mean_ci_lower"]),
                    "upper_bound": float(row["mean_ci_upper"])
                }
            )
        return {"drug_name": payload.drug_name, "forecast": response}
    except HTTPException as error:
        raise error
    except Exception:
        raise HTTPException(status_code=422, detail="Invalid input")


@app.post("/predict/expiry-risk", response_model=ExpiryRiskResponse)
def predict_expiry_risk(payload: ExpiryRiskRequest):
    try:
        expiry_date = datetime.strptime(payload.expiry_date, "%Y-%m-%d").date()
        today = datetime.utcnow().date()
        days_until_expiry = (expiry_date - today).days
        if payload.avg_daily_sales <= 0:
            raise HTTPException(status_code=422, detail="avg_daily_sales must be positive")
        stock_cover_days = payload.current_stock / payload.avg_daily_sales
        units_at_risk = max(0, payload.current_stock - payload.avg_daily_sales * days_until_expiry)
        model_path = MODEL_DIR / "expiry_risk_model.joblib"
        if model_path.exists():
            model = joblib.load(model_path)
        else:
            model = train_expiry_risk_model(model_path)
        features = np.array([[days_until_expiry, stock_cover_days, units_at_risk]])
        risk_level = model.predict(features)[0]
        return {
            "risk_level": risk_level,
            "days_until_expiry": int(days_until_expiry),
            "stock_cover_days": float(round(stock_cover_days, 2)),
            "units_at_risk": float(round(units_at_risk, 2))
        }
    except HTTPException as error:
        raise error
    except Exception:
        raise HTTPException(status_code=422, detail="Invalid input")


@app.post("/detect/anomaly", response_model=AnomalyResponse)
def detect_anomaly(payload: AnomalyRequest):
    try:
        if len(payload.sales_history) < 2:
            raise HTTPException(status_code=422, detail="sales_history too short")
        model_path = MODEL_DIR / f"isolation_{payload.drug_name}.joblib"
        model = train_isolation_forest(payload.sales_history, model_path)
        series = np.array([point.quantity_sold for point in payload.sales_history]).reshape(-1, 1)
        scores = model.score_samples(series)
        preds = model.predict(series)
        flagged_points = []
        for point, score, pred in zip(payload.sales_history, scores, preds):
            if pred == -1:
                flagged_points.append(
                    FlaggedPoint(date=point.date, quantity_sold=point.quantity_sold, score=float(score))
                )
        is_anomaly = len(flagged_points) > 0
        anomaly_score = float(np.min(scores))
        return {
            "is_anomaly": is_anomaly,
            "anomaly_score": anomaly_score,
            "flagged_points": [fp.dict() for fp in flagged_points]
        }
    except HTTPException as error:
        raise error
    except Exception:
        raise HTTPException(status_code=422, detail="Invalid input")
