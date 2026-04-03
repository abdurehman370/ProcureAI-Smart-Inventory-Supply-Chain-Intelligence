from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
import os
from datetime import datetime, timedelta

app = FastAPI(title="Smart Procurement Intelligence API")

class ForecastRequest(BaseModel):
    product_id: str
    historical_sales: list[int] # e.g. last 30 days of daily sales

@app.get("/")
def read_root():
    return {"status": "ok", "service": "Python Intelligence Microservice"}

@app.post("/forecast")
def demand_forecast(req: ForecastRequest):
    if len(req.historical_sales) < 7:
        raise HTTPException(status_code=400, detail="Not enough historical data (minimum 7 data points)")
        
    df = pd.DataFrame({
        "day": range(len(req.historical_sales)),
        "sales": req.historical_sales
    })
    
    # Simple linear regression for demo purposes
    X = df[['day']]
    y = df['sales']
    
    model = LinearRegression()
    model.fit(X, y)
    
    future_days = np.array([[len(req.historical_sales) + i] for i in range(30)])
    predictions = model.predict(future_days)
    
    # ensure no negative predictions
    predictions = [max(0, int(p)) for p in predictions]
    
    return {
        "product_id": req.product_id,
        "forecast_7_days": sum(predictions[:7]),
        "forecast_30_days": sum(predictions),
        "reorder_recommendation": sum(predictions[:14]) # recommend ordering 14 days of stock
    }

class PriceHistoryItem(BaseModel):
    date: str
    price: float

class AnomalyRequest(BaseModel):
    supplier_id: str
    product_id: str
    price_history: list[PriceHistoryItem]

@app.post("/detect-anomaly")
def detect_price_anomaly(req: AnomalyRequest):
    if len(req.price_history) < 3:
        return {"anomaly_detected": False, "level": "LOW", "message": "Not enough data"}
        
    prices = [p.price for p in req.price_history]
    mean_price = np.mean(prices[:-1]) # Compare latest to historical mean
    latest_price = prices[-1]
    
    threshold = 1.15 # 15% jump is an anomaly
    
    if latest_price > mean_price * threshold:
        return {
            "anomaly_detected": True, 
            "level": "HIGH", 
            "message": f"Price jumped by {((latest_price/mean_price)-1)*100:.1f}% recently.",
            "latest_price": latest_price,
            "historical_mean": mean_price
        }
    
    return {
        "anomaly_detected": False, 
        "level": "LOW", 
        "message": "Price stable"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
