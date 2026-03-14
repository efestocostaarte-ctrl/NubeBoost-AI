import pandas as pd
import numpy as np
from datetime import datetime, timedelta


def _ensure_datetime(df, col='created_at'):
    if df.empty:
        return df
    if not np.issubdtype(df[col].dtype, np.datetime64):
        df[col] = pd.to_datetime(df[col])
    return df


def calculate_metrics(store_id, period_days=7, orders_df=None, products_df=None):
    """
    Calcula métricas para una tienda.

    orders_df: DataFrame con columnas: order_id, created_at (datetime), total (float), items (list of dicts)
    products_df: DataFrame con columnas: product_id, name, price, cost

    Retorna dict con la estructura solicitada en el prompt maestro.
    """
    periodo_text = f"últimos {period_days} días"
    if orders_df is None or products_df is None:
        return {
            "periodo": periodo_text,
            "producto_estrella": None,
            "producto_mayor_margen": None,
            "producto_menor_margen": None,
            "ventas_totales": 0.0,
            "utilidad_total": 0.0,
            "numero_ordenes": 0,
            "ticket_promedio": 0.0,
            "top_5_productos": [],
            "resumen_natural": "No hay datos disponibles"
        }

    orders_df = orders_df.copy()
    products_df = products_df.copy()
    orders_df = _ensure_datetime(orders_df, 'created_at')

    cutoff = datetime.utcnow() - timedelta(days=period_days)
    recent_orders = orders_df[orders_df['created_at'] >= cutoff]

    if recent_orders.empty:
        return {
            "periodo": periodo_text,
            "ventas_totales": 0.0,
            "utilidad_total": 0.0,
            "numero_ordenes": 0,
            "ticket_promedio": 0.0,
            "top_5_productos": [],
            "resumen_natural": "No se registraron ventas en el periodo"
        }

    # Expand items into rows
    rows = []
    for _, r in recent_orders.iterrows():
        items = r.get('items') or []
        for it in items:
            rows.append({
                'order_id': r.get('order_id'),
                'created_at': r.get('created_at'),
                'product_id': it.get('product_id'),
                'quantity': int(it.get('quantity', 1)),
                'unit_price': float(it.get('unit_price', it.get('price', 0.0)))
            })

    items_df = pd.DataFrame(rows)
    if items_df.empty:
        return {
            "periodo": periodo_text,
            "ventas_totales": float(recent_orders['total'].sum()),
            "utilidad_total": 0.0,
            "numero_ordenes": int(recent_orders.shape[0]),
            "ticket_promedio": float(recent_orders['total'].mean()),
            "top_5_productos": [],
            "resumen_natural": "No hay líneas de pedido"
        }

    # Aggregate per product
    prod_agg = items_df.groupby('product_id').agg(
        unidades_vendidas=pd.NamedAgg(column='quantity', aggfunc='sum'),
        ingresos_totales=pd.NamedAgg(column='unit_price', aggfunc=lambda s: (s * items_df.loc[s.index, 'quantity']).sum())
    ).reset_index()

    # Join product info
    products_df = products_df.rename(columns={
        'id': 'product_id'
    })
    merged = prod_agg.merge(products_df, on='product_id', how='left')

    # Compute margins
    merged['cost'] = merged.get('cost', 0.0).fillna(0.0)
    merged['precio_unitario'] = merged.get('price', np.nan)
    # utilidad total estimada = ingresos_totales - cost * unidades
    merged['utilidad_total'] = merged['ingresos_totales'] - merged['cost'] * merged['unidades_vendidas']
    # margen porcentaje
    merged['margen_porcentaje'] = np.where(merged['ingresos_totales'] > 0, merged['utilidad_total'] / merged['ingresos_totales'] * 100.0, 0.0)

    # producto estrella
    estrella = merged.sort_values('unidades_vendidas', ascending=False).head(1)
    mayor_margen = merged.sort_values('margen_porcentaje', ascending=False).head(1)
    menor_margen = merged.sort_values('margen_porcentaje', ascending=True).head(1)

    top_5 = merged.sort_values('unidades_vendidas', ascending=False).head(5)

    ventas_totales = float(recent_orders['total'].sum())
    utilidad_total = float(merged['utilidad_total'].sum())
    numero_ordenes = int(recent_orders.shape[0])
    ticket_promedio = float(recent_orders['total'].mean())

    producto_estrella = None
    if not estrella.empty:
        r = estrella.iloc[0]
        producto_estrella = {
            'nombre': r.get('name') or str(r.get('product_id')),
            'unidades_vendidas': int(r.get('unidades_vendidas', 0)),
            'ingresos_totales': float(r.get('ingresos_totales', 0.0)),
            'porcentaje_ventas': float(r.get('unidades_vendidas', 0)) / float(merged['unidades_vendidas'].sum()) * 100.0 if merged['unidades_vendidas'].sum() > 0 else 0.0
        }

    producto_mayor_margen = None
    if not mayor_margen.empty:
        r = mayor_margen.iloc[0]
        producto_mayor_margen = {
            'nombre': r.get('name') or str(r.get('product_id')),
            'margen_porcentaje': float(r.get('margen_porcentaje', 0.0)),
            'utilidad_total': float(r.get('utilidad_total', 0.0))
        }

    producto_menor_margen = None
    if not menor_margen.empty:
        r = menor_margen.iloc[0]
        producto_menor_margen = {
            'nombre': r.get('name') or str(r.get('product_id')),
            'margen_porcentaje': float(r.get('margen_porcentaje', 0.0))
        }

    top_5_list = []
    for _, row in top_5.iterrows():
        top_5_list.append({
            'nombre': row.get('name') or str(row.get('product_id')),
            'unidades_vendidas': int(row.get('unidades_vendidas', 0)),
            'ingresos_totales': float(row.get('ingresos_totales', 0.0))
        })

    resumen_natural = f"En {periodo_text} vendiste ${ventas_totales:.2f} en {numero_ordenes} órdenes. Tu producto estrella fue {producto_estrella['nombre']} con {producto_estrella['unidades_vendidas']} unidades." if producto_estrella else ''

    return {
        'periodo': periodo_text,
        'producto_estrella': producto_estrella,
        'producto_mayor_margen': producto_mayor_margen,
        'producto_menor_margen': producto_menor_margen,
        'ventas_totales': ventas_totales,
        'utilidad_total': utilidad_total,
        'numero_ordenes': numero_ordenes,
        'ticket_promedio': ticket_promedio,
        'top_5_productos': top_5_list,
        'resumen_natural': resumen_natural
    }
