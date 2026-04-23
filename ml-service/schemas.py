from pydantic import BaseModel, Field
from typing import List


class DemandRequest(BaseModel):
    drug_name: str = Field(..., min_length=1)
    periods: int = Field(..., gt=0, le=60)


class DemandForecast(BaseModel):
    date: str
    predicted: float
    lower_bound: float
    upper_bound: float


class DemandResponse(BaseModel):
    drug_name: str
    forecast: List[DemandForecast]


class ExpiryRiskRequest(BaseModel):
    expiry_date: str
    current_stock: float
    avg_daily_sales: float


class ExpiryRiskResponse(BaseModel):
    risk_level: str
    days_until_expiry: int
    stock_cover_days: float
    units_at_risk: float


class SalesPoint(BaseModel):
    date: str
    quantity_sold: float


class AnomalyRequest(BaseModel):
    drug_name: str
    sales_history: List[SalesPoint]


class FlaggedPoint(BaseModel):
    date: str
    quantity_sold: float
    score: float


class AnomalyResponse(BaseModel):
    is_anomaly: bool
    anomaly_score: float
    flagged_points: List[FlaggedPoint]
