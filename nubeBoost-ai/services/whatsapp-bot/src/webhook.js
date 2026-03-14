const express = require('express');
const WhatsAppClient = require('./client');
const { getSession, setSession } = require('./session.manager');
const onboarding = require('./flows/onboarding.flow');
const queryFlow = require('./flows/query.flow');
const menuFlow = require('./flows/menu.flow');

const app = express();
app.use(express.json());

const client = new WhatsAppClient();

app.get('/health', (req, res)=> res.json({status: 'ok'}));

// Webhook verification for Meta
app.get('/webhook/whatsapp', (req, res)=>{
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];
  if(token === process.env.META_WEBHOOK_VERIFY_TOKEN){
    return res.send(challenge);
  }
  return res.status(403).send('Forbidden');
});

app.post('/webhook/whatsapp', async (req, res)=>{
  try{
    const body = req.body;
    // Simplified parsing
    const from = body.from || body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.from || 'unknown';
    const text = body.text || body.message || body.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.text?.body || '';

    const session = await getSession(from);
    if(!session || session.state === 'IDLE'){
      // start onboarding or menu
      if(text.toLowerCase().includes('hola') || text.trim()===''){
        await onboarding(from, client);
        return res.json({ ok: true });
      }
      await menuFlow(from, client);
      return res.json({ ok: true });
    }

    // If awaiting auth
    if(session.state === 'AWAITING_STORE_AUTH'){
      // assume text contains store id
      await setSession(from, { state: 'READY', store_id: text.trim() });
      await client.sendMessage(from, 'Tienda vinculada. Ya puedes preguntar por tus métricas.');
      return res.json({ ok: true });
    }

    // Otherwise query flow
    await queryFlow(from, text, client);
    return res.json({ ok: true });
  }catch(e){
    console.error('webhook processing error', e.message || e);
    return res.status(500).json({ error: 'processing error' });
  }
});

if(require.main === module){
  app.listen(process.env.PORT || 3001, ()=> console.log('WhatsApp bot started'));
} else {
  module.exports = app;
}
