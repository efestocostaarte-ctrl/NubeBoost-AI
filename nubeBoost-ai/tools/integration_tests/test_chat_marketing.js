const axios = require('axios');

const gateway = process.env.GATEWAY_URL || 'http://localhost:3000';
const headers = { 'x-api-key': process.env.INTERNAL_KEY || 'clave_secreta_entre_servicios' };

async function testOne(qtype){
  try{
    const resp = await axios.post(`${gateway}/chat`, { store_id: 'demo_store_hackathon', query_type: qtype, question: 'prueba' }, { headers });
    const data = resp.data;
    const ok = data && data.summary && data.raw;
    console.log(`[${qtype}] -> ${ok ? 'OK' : 'FAIL'}`);
    if (!ok) console.log('resp:', data);
    return !!ok;
  }catch(e){
    console.error(`[${qtype}] error`, e.message || e);
    return false;
  }
}

async function run(){
  const qtypes = ['marketing_ads','marketing_email','promo_performance','alerta_stock','alerta_margen','unknown_q'];
  const results = {};
  for(const q of qtypes){
    results[q] = await testOne(q);
  }
  console.log('\nSummary:');
  console.table(results);
  const all = Object.values(results).filter(v=>v).length;
  process.exit(all === qtypes.length ? 0 : 1);
}

run();
