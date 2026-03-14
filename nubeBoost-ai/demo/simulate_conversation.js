const axios = require('axios');
const script = [
  { from: '+521234567890', text: 'Hola' },
  { from: '+521234567890', text: '¿Cuál fue mi producto más vendido esta semana?' },
  { from: '+521234567890', text: '¿Y cuál tiene mayor margen?' },
  { from: '+521234567890', text: 'Dame el resumen de la semana' }
];

(async ()=>{
  for(const msg of script){
    const start = Date.now();
    // call api-gateway webhook
    try{
      const res = await axios.post('http://localhost:3000/webhook/whatsapp', { from: msg.from, text: msg.text });
      const elapsed = Date.now()-start;
      console.log('> Sent:', msg.text);
      console.log('< Received:', res.data, `(${elapsed}ms)`);
    }catch(e){
      console.error('Error sending', e.message);
    }
    await new Promise(r=>setTimeout(r, 2000));
  }
})();
