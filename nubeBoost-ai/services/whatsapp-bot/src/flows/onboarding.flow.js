const { setSession } = require('../session.manager');
module.exports = async function onboarding(phone, client){
  await setSession(phone, { state: 'AWAITING_STORE_AUTH' });
  await client.sendMessage(phone, '¡Bienvenido a NubeBoost! Por favor responde con el código de tu tienda para vincularla.');
}
