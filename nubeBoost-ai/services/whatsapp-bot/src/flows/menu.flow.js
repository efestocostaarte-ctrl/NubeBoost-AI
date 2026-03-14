module.exports = async function menuFlow(phone, client){
  const text = `Menú:\n1) Producto más vendido\n2) Mayor margen\n3) Ventas totales\n4) Resumen semanal`;
  await client.sendMessage(phone, text);
}
