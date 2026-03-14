from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from .engine import calculate_metrics
from .formatters import format_for_whatsapp
from .models.categorization import Categorizer
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

app = FastAPI()


class AnalyzeRequest(BaseModel):
    store_id: str
    query_type: str
    period_days: int = 7


def _generate_demo_data(days=90, n_orders=200, n_products=20):
    # Generate demo products
    products = []
    for i in range(1, n_products+1):
        products.append({'product_id': f'p{i}', 'name': f'Producto {i}', 'price': float(10 + i), 'cost': float(5 + i/2)})
    products_df = pd.DataFrame(products)

    # Generate orders
    orders = []
    now = datetime.utcnow()
    for k in range(n_orders):
        days_ago = np.random.randint(0, days)
        created = now - timedelta(days=int(days_ago), hours=np.random.randint(0,24))
        num_items = np.random.randint(1,4)
        items = []
        total = 0.0
        for _ in range(num_items):
            p = products[np.random.randint(0, n_products)]
            qty = int(np.random.randint(1,5))
            price = p['price']
            items.append({'product_id': p['product_id'], 'quantity': qty, 'unit_price': price})
            total += price * qty
        orders.append({'order_id': f'o{k}', 'created_at': created, 'total': total, 'items': items})
    orders_df = pd.DataFrame(orders)
    return orders_df, products_df


@app.post('/analyze')
async def analyze(req: AnalyzeRequest):
    try:
        # In real deployment we'd query Postgres for raw_orders/raw_products
        orders_df, products_df = _generate_demo_data(days=90, n_orders=200, n_products=20)
        metrics = calculate_metrics(req.store_id, req.period_days, orders_df=orders_df, products_df=products_df)
        summary = format_for_whatsapp(metrics, req.query_type)
        return {"metrics": metrics, "summary": summary}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get('/health')
async def health():
    return {"status":"ok"}


# Initialize categorizer and try loading default model
CAT = Categorizer()
MODEL_LOADED = CAT.load('v1')


class PredictRequest(BaseModel):
    title: str


@app.post('/predict-category')
async def predict_category(req: PredictRequest, x_api_key: str = None):
    # Protected endpoint: require internal API key
    import os
    secret = os.environ.get('API_INTERNAL_SECRET')
    if not secret:
        raise HTTPException(status_code=500, detail='API_INTERNAL_SECRET not configured on analytics service')
    if x_api_key != secret:
        raise HTTPException(status_code=401, detail='unauthorized')

    if not MODEL_LOADED:
        raise HTTPException(status_code=503, detail='categorization model not loaded')

    try:
        cat = CAT.predict([req.title])[0]
        probs = None
        try:
            probs = CAT.predict_proba([req.title]).tolist()
        except Exception:
            probs = None
        return { 'category': cat, 'probs': probs }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
