// Ejemplo minimal de extracción paginada desde Tiendanube (pseudo)
const axios = require('axios');

async function fetchOrders(storeId, accessToken){
  const base = `https://api.tiendanube.com/v1/${storeId}`;
  let page = 1;
  let results = [];
  while(true){
    const r = await axios.get(`${base}/orders`, { params: { page }, headers: { 'Authentication': `Bearer ${accessToken}` } });
    if (!r.data || r.data.length === 0) break;
    results.push(...r.data);
    page += 1;
    if (page > 50) break; // safety
  }
  return results;
}

module.exports = { fetchOrders };
