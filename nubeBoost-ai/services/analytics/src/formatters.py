def format_for_whatsapp(metrics, query_type):
    if metrics is None:
        return "No hay datos disponibles."
    if query_type == 'producto_mas_vendido':
        p = metrics.get('producto_estrella')
        if not p:
            return 'No hay producto estrella en el periodo.'
        return f"🔥 Producto estrella: {p['nombre']} — {p['unidades_vendidas']} unidades, ingresos: ${p['ingresos_totales']:.2f}"
    if query_type == 'mayor_margen':
        p = metrics.get('producto_mayor_margen')
        if not p:
            return 'No hay datos de margen.'
        return f"📈 Mayor margen: {p['nombre']} — margen: {p['margen_porcentaje']:.2f}%, utilidad: ${p['utilidad_total']:.2f}"
    if query_type == 'resumen_semanal':
        return metrics.get('resumen_natural', '')
    if query_type == 'ventas_totales':
        return f"💰 Ventas totales: ${metrics.get('ventas_totales', 0.0):.2f} en el periodo"
    return 'Consulta no reconocida. Usa: producto_mas_vendido, mayor_margen, resumen_semanal, ventas_totales.'
