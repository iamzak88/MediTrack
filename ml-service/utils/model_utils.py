import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, IsolationForest
import joblib
from pathlib import Path


def train_expiry_risk_model(model_path: Path) -> RandomForestClassifier:
    rng = np.random.default_rng(42)
    days_until_expiry = rng.integers(1, 180, size=800)
    current_stock = rng.integers(10, 1000, size=800)
    avg_daily_sales = rng.integers(1, 50, size=800)
    stock_cover_days = current_stock / avg_daily_sales
    labels = []
    for d, cover in zip(days_until_expiry, stock_cover_days):
        if d < 30 and cover > d:
            labels.append("HIGH")
        elif d < 60:
            labels.append("MEDIUM")
        else:
            labels.append("LOW")
    data = pd.DataFrame(
        {
            "days_until_expiry": days_until_expiry,
            "stock_cover_days": stock_cover_days,
            "units_at_risk": np.maximum(0, current_stock - avg_daily_sales * days_until_expiry),
            "label": labels
        }
    )
    X = data[["days_until_expiry", "stock_cover_days", "units_at_risk"]]
    y = data["label"]
    model = RandomForestClassifier(n_estimators=200, random_state=42)
    model.fit(X, y)
    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, model_path)
    return model


def train_isolation_forest(sales_history, model_path: Path) -> IsolationForest:
    series = np.array([point["quantity_sold"] for point in sales_history]).reshape(-1, 1)
    model = IsolationForest(contamination=0.05, random_state=42)
    model.fit(series)
    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, model_path)
    return model
