const axios = require('axios');

const INTENTS = {
  "mas vendido|top producto|estrella": "producto_mas_vendido",
  "margen|utilidad|ganancia": "mayor_margen",
  "ventas totales|cuanto vendi|total": "ventas_totales",
  "resumen|reporte|como voy": "resumen_semanal",
};

function detectIntent(text){
  const t = (text || '').toLowerCase();
  for(const pattern in INTENTS){
    const re = new RegExp(pattern, 'i');
    if(re.test(t)) return INTENTS[pattern];
  }
  return null;
}

async function handleWhatsApp(req, res){
  const body = req.body || {};
  const text = body.text || body.message || '';
  const from = body.from || body.phone || 'unknown';
  const intent = detectIntent(text);
  if(!intent){
    return res.json({ reply: 'No entendí. Opciones: producto_mas_vendido, mayor_margen, ventas_totales, resumen_semanal' });
  }

  try{
  // Call analytics via gateway proxy or direct analytics service if configured
  const analyticsUrl = process.env.ANALYTICS_URL || 'http://analytics:8000/analyze';
  // If ANALYTICS_URL is not set, call the local /analyze proxy on this gateway
  const targetUrl = process.env.ANALYTICS_URL ? analyticsUrl : `${process.env.SELF_URL || ''}/analyze`;
  const url = process.env.ANALYTICS_URL ? analyticsUrl : '/analyze';
    // if calling local proxy, include internal API key so auth middleware allows the request
    const internalKey = process.env.API_INTERNAL_SECRET || 'clave_secreta_entre_servicios';
    const target = process.env.ANALYTICS_URL ? analyticsUrl : (process.env.SELF_URL || `http://api-gateway:3000`) + '/analyze';
    const headers = process.env.ANALYTICS_URL ? {} : { 'x-api-key': internalKey };
    const r = await axios.post(target, { store_id: process.env.TIENDANUBE_STORE_ID || 'demo_store_hackathon', query_type: intent }, { headers });
    const summary = r.data.summary || JSON.stringify(r.data.metrics || {});
    // In production we'd call WhatsApp provider here. For now just return the text
    return res.json({ reply: summary });
  }catch(e){
    console.error('Analytics call failed', e.message || e);
    return res.status(500).json({ error: 'Analytics error' });
  }
}

module.exports = { handleWhatsApp, detectIntent };
