const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const auth = require('./middleware/auth');
const rateLimit = require('./middleware/rateLimit');
const logger = require('./middleware/logger');
const { handleWhatsApp } = require('./handlers/whatsapp.handler');

app.use(logger);
app.use(auth);
app.use(rateLimit);

app.get('/health', (req, res)=> res.json({status: 'ok'}));

app.post('/webhook/whatsapp', (req, res)=> handleWhatsApp(req, res));

// Register a store (simple insert into stores table via API call to internal DB endpoint or direct DB)
app.post('/stores/register', (req, res)=>{
  const { store_id, access_token } = req.body;
  // For demo we echo back
  return res.json({ ok: true, store_id, access_token });
});

app.get('/stores/:store_id/metrics', async (req, res)=>{
  const store_id = req.params.store_id;
  const analyticsUrl = process.env.ANALYTICS_URL || 'http://analytics:8000/analyze';
  try{
    const r = await axios.post(analyticsUrl, { store_id, query_type: 'resumen_semanal' });
    return res.json(r.data);
  }catch(e){
    return res.status(500).json({ error: 'analytics error', detail: e.message });
  }
});

// Proxy endpoint so frontend can call /analyze on API gateway and gateway forwards to analytics service
app.post('/analyze', async (req, res) => {
  const analyticsUrl = process.env.ANALYTICS_URL || 'http://analytics:8000/analyze';
  try{
    const r = await axios.post(analyticsUrl, req.body, { headers: { 'content-type': 'application/json' } });
    return res.status(r.status).json(r.data);
  }catch(e){
    return res.status(500).json({ error: 'analytics proxy error', detail: e.message });
  }
});

const { isMarketingOrAlert, composeReply } = require('./marketing/compose');

// Chat endpoint: returns a human-friendly summary. If LLM provider is configured, use it to enrich the text.
app.post('/chat', async (req, res) => {
  const analyticsUrl = process.env.ANALYTICS_URL || 'http://analytics:8000/analyze';
  const llmProvider = process.env.LLM_PROVIDER || '';
  const qtype = req.body && req.body.query_type ? req.body.query_type : null;
  try{
    const r = await axios.post(analyticsUrl, req.body, { headers: { 'content-type': 'application/json' } });
    let summary = (r.data && r.data.summary) ? r.data.summary : JSON.stringify(r.data);

    // Heuristic router: for marketing / alert qtypes, compose friendly reply here
    if (qtype && isMarketingOrAlert(qtype)){
      const metrics = r.data && r.data.metrics ? r.data.metrics : r.data;
      const composed = composeReply(qtype, metrics);
      return res.json({ summary: composed, raw: r.data });
    }

    // If LLM configured and OPENAI_API_KEY present, call OpenAI to make the text more digestible
    if (llmProvider.toLowerCase() === 'openai' && process.env.OPENAI_API_KEY){
      try{
        const prompt = `Convierte este resumen en un texto breve, claro y amigable para dueños de tiendas que no son técnicos:\n\n${summary}\n\nManténlo en máximo 3 oraciones.`;
        const openaiUrl = 'https://api.openai.com/v1/chat/completions';
        const resp = await axios.post(openaiUrl, {
          model: 'gpt-3.5-turbo',
          messages: [ { role: 'user', content: prompt } ],
          max_tokens: 256
        }, { headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' } });
        if (resp.data && resp.data.choices && resp.data.choices[0]){
          summary = resp.data.choices[0].message.content.trim();
        }
      }catch(e){
        // fall back to original summary if LLM fails
        console.error('LLM enrichment failed', e.message || e);
      }
    } else {
      // Simple rewrite to be more digestible (no external LLM)
      summary = makeFriendly(summary);
    }

    return res.json({ summary, raw: r.data });
  }catch(e){
    return res.status(500).json({ error: 'chat error', detail: e.message });
  }
});

function makeFriendly(text){
  // Very simple heuristics: shorten and replace jargon
  if (!text) return '';
  let s = String(text);
  s = s.replace(/\$(\d+\.\d{2})/g, (m,p)=>`$${p}`);
  // keep first 2 sentences
  const parts = s.split(/(?<=[.!?])\s+/);
  return parts.slice(0,2).join(' ');
}

app.post('/stores/:store_id/trigger-extraction', async (req, res)=>{
  const store_id = req.params.store_id;
  // In a real system we'd publish a request to extractor or call its endpoint. For demo: respond OK
  return res.json({ ok: true, store_id });
});

if (require.main === module) {
  app.listen(process.env.API_GATEWAY_PORT || 3000, ()=> console.log('API Gateway started'));
} else {
  module.exports = app;
}
