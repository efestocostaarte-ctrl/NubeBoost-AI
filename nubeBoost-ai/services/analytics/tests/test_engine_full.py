import pandas as pd
import numpy as np
from datetime import datetime, timedelta

from src.engine import calculate_metrics


def generate_sample(n_orders=60, n_products=20):
    products = []
    for i in range(1, n_products+1):
        products.append({'product_id': f'p{i}', 'name': f'Producto {i}', 'price': float(10 + i), 'cost': float(5 + i/2)})
    products_df = pd.DataFrame(products)

    orders = []
    now = datetime.utcnow()
    for k in range(n_orders):
        created = now - timedelta(days=np.random.randint(0,7))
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


def test_calculate_metrics_basic():
    orders_df, products_df = generate_sample(60, 20)
    metrics = calculate_metrics('demo_store', 7, orders_df=orders_df, products_df=products_df)
    assert 'ventas_totales' in metrics
    assert metrics['numero_ordenes'] > 0
    assert isinstance(metrics['top_5_productos'], list)
