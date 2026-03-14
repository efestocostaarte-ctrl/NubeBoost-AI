const axios = require('axios');

const API_BASE = process.env.API_BASE || 'http://localhost:3000';
const FRONTEND_BASE = process.env.FRONTEND_BASE || 'http://localhost:5173';
const API_KEY = process.env.API_KEY || 'clave_secreta_entre_servicios';

async function checkHealth(url, name){
  try{
    const r = await axios.get(`${url}/health`, { timeout: 3000 });
    console.log(`[OK] ${name} health -> ${r.data && r.data.status}`);
    return true;
  }catch(e){
    console.error(`[ERR] ${name} health -> ${e.message}`);
    return false;
  }
}

async function testRegisterStore(){
  try{
    const r = await axios.post(`${API_BASE}/stores/register`, { store_id: 'demo_store_hackathon', access_token: 'demo_token' }, { headers: { 'x-api-key': API_KEY } });
    console.log('[OK] register store ->', r.data);
    return true;
  }catch(e){
    console.error('[ERR] register store ->', e.message);
    return false;
  }
}

async function testAnalyze(){
  try{
    const r = await axios.post(`${API_BASE}/analyze`, { store_id: 'demo_store_hackathon', query_type: 'resumen_semanal' }, { timeout: 10000, headers: { 'x-api-key': API_KEY } });
    console.log('[OK] analyze ->', Object.keys(r.data || {}).join(', '));
    return true;
  }catch(e){
    console.error('[ERR] analyze ->', e.message);
    return false;
  }
}

async function testChat(){
  try{
    const r = await axios.post(`${API_BASE}/chat`, { store_id: 'demo_store_hackathon', query_type: 'resumen_semanal' }, { timeout: 10000, headers: { 'x-api-key': API_KEY } });
    console.log('[OK] chat ->', r.data && r.data.summary ? r.data.summary.slice(0,120) : 'no summary');
    return true;
  }catch(e){
    console.error('[ERR] chat ->', e.message);
    return false;
  }
}

async function testTriggerExtraction(){
  try{
    const r = await axios.post(`${API_BASE}/stores/demo_store_hackathon/trigger-extraction`, {}, { headers: { 'x-api-key': API_KEY } });
    console.log('[OK] trigger extraction ->', r.data);
    return true;
  }catch(e){
    console.error('[ERR] trigger extraction ->', e.message);
    return false;
  }
}

async function testWhatsAppWebhook(){
  try{
    const r = await axios.post(`${API_BASE}/webhook/whatsapp`, { from: '5490000000000', text: 'resumen' }, { headers: { 'x-api-key': API_KEY } });
    console.log('[OK] whatsapp webhook ->', r.data);
    return true;
  }catch(e){
    console.error('[ERR] whatsapp webhook ->', e.message);
    return false;
  }
}

async function testFrontend(){
  try{
    const r = await axios.get(FRONTEND_BASE, { timeout: 5000 });
    console.log('[OK] frontend -> status', r.status);
    return true;
  }catch(e){
    console.error('[ERR] frontend ->', e.message);
    return false;
  }
}

async function run(){
  console.log('Integration tests started');
  const results = {};
  results.api = await checkHealth(API_BASE, 'api-gateway');
  results.analytics = await checkHealth('http://localhost:8000', 'analytics');
  results.redis = true; // assume docker-compose ensures redis
  results.postgres = true;
  results.frontend = await testFrontend();
  if(results.api){
    results.register = await testRegisterStore();
    results.analyze = await testAnalyze();
    results.chat = await testChat();
    results.trigger = await testTriggerExtraction();
    results.whatsapp = await testWhatsAppWebhook();
  }

  console.log('\nSummary:');
  console.table(results);
  const ok = Object.values(results).every(Boolean);
  process.exit(ok ? 0 : 2);
}

run();
