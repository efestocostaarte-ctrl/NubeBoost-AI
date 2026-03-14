const axios = require('axios');
const { setSession } = require('../session.manager');

module.exports = async function queryFlow(phone, text, client){
  await setSession(phone, { state: 'PROCESSING' });
  // detect type naive
  const t = text.toLowerCase();
  let q = 'resumen_semanal';
  if(t.includes('mas vendido')) q = 'producto_mas_vendido';
  if(t.includes('margen')) q = 'mayor_margen';
  if(t.includes('ventas')) q = 'ventas_totales';

  const analyticsUrl = process.env.ANALYTICS_URL || 'http://analytics:8000/analyze';
  try{
    const r = await axios.post(analyticsUrl, { store_id: process.env.TIENDANUBE_STORE_ID || 'demo_store_hackathon', query_type: q });
    const summary = r.data.summary || JSON.stringify(r.data.metrics || {});
    await client.sendMessage(phone, summary);
  }catch(e){
    await client.sendMessage(phone, 'Lo siento, hubo un error procesando tu consulta.');
  }
}
