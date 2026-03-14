/**
 * Heuristic marketing and alert reply composer.
 * Export two helpers: isMarketingOrAlert(qtype) and composeReply(qtype, metrics)
 */
const KNOWN = new Set(['marketing_ads','marketing_email','promo_performance','marketing_suggestions','upsell_strategies','bundling','conversion_ideas','cross_sell','pricing_recommendation','alerta_margen','alerta_stock','alerta_devoluciones','alerta_caida_ventas','replenishment']);

function isMarketingOrAlert(qtype){
  return !!qtype && KNOWN.has(qtype);
}

function composeReply(qtype, metrics){
  const m = metrics && metrics.metrics ? metrics.metrics : metrics || {};
  const star = m && m.producto_estrella ? (m.producto_estrella.nombre || m.producto_estrella) : null;
  const ventas = m && (typeof m.ventas_totales !== 'undefined') ? m.ventas_totales : null;
  switch(qtype){
    case 'marketing_ads':
    case 'marketing_suggestions':
      return `Ideas rápidas: 1) Promociona "${star || 'tu producto estrella'}" con descuento por tiempo limitado. 2) Usa anuncios con imagen + oferta; segmenta a compradores recientes. 3) Prueba carrusel con top 3 productos.`;
    case 'marketing_email':
      return `Campaña sugerida: Email con subject "Oferta exclusiva para clientes fieles" mostrando tu producto estrella (${star || 'producto principal'}) y 10% de descuento para recuperar clientes.`;
    case 'promo_performance':
      return `En el periodo vendiste ${ventas != null ? '$'+Number(ventas).toFixed(2) : 'N/A'}. Revisa las promos que mostraron mayor conversión en top productos.`;
    case 'upsell_strategies':
      return `Sugerencia de upsell: ofrecer accesorios relacionados al producto estrella (${star || 'producto principal'}) con descuento al agregar al carrito.`;
    case 'conversion_ideas':
      return `Ideas para aumentar conversión: mejores fotos, reviews visibles, CTA claro y envío gratis sobre cierto monto.`;
    case 'alerta_margen':
      return `Alerta: detectamos productos con margen bajo. Revisa costos y considera ajustar precio o promocionar productos de mayor margen.`;
    case 'alerta_stock':
      return `Alerta de stock: revisa inventario de los productos en top ventas y prioriza reabastecerlos.`;
    case 'alerta_devoluciones':
      return `Alerta: algunos productos tienen alta tasa de devoluciones; inspecciona calidad/descripción y política de envío.`;
    case 'alerta_caida_ventas':
      return `Alerta de caída: observamos una caída en ventas respecto al periodo anterior. Revisa campañas y precios.`;
    case 'replenishment':
      return `Prioridad de reabastecimiento: comienza por el producto estrella (${star || 'producto principal'}) y los productos en top 5.`;
    case 'pricing_recommendation':
      return `Recomendación de precios: evalúa aumentar el precio de productos con alta demanda y margen positivo.`;
    case 'cross_sell':
      return `Cross-sell: muestra complementos al producto estrella durante el checkout.`;
    default:
      return `Consulta no reconocida. Usa: producto_mas_vendido, mayor_margen, resumen_semanal, ventas_totales.`;
  }
}

module.exports = { isMarketingOrAlert, composeReply };
