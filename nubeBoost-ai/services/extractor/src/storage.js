const { Client } = require('pg');
let Redis;
try{ Redis = require('ioredis'); }catch(e){ Redis = null }

function getClient(){
  return new Client({
    host: process.env.POSTGRES_HOST || 'postgres',
    user: process.env.POSTGRES_USER || 'nubeBoost_user',
    password: process.env.POSTGRES_PASSWORD || 'cambia_esto_en_produccion',
    database: process.env.POSTGRES_DB || 'nubeBoost'
  });
}

function getRedis(){
  if (!Redis) return null;
  const url = process.env.REDIS_URL || 'redis://redis:6379/0';
  return new Redis(url);
}

async function publishToIngest(kind, data){
  const r = getRedis();
  if (!r) return;
  try{
    await r.lpush(process.env.INGEST_QUEUE || 'ingest_queue', JSON.stringify({ type: kind, data }));
  }catch(e){
    console.error('Failed to publish to ingest queue', e.message || e);
  }finally{
    try{ r.disconnect(); }catch(e){}
  }
}

async function saveRawOrder(storeId, order){
  // Try to persist in Postgres but continue even if DB fails
  try{
    const client = getClient();
    await client.connect();
    const text = `INSERT INTO raw_orders (store_id, order_id, data) VALUES ($1, $2, $3)`;
    await client.query(text, [storeId, order.order_id || order.id || order.order_number || null, order]);
    await client.end();
  }catch(e){
    console.error('Postgres insert failed for order', e.message || e);
  }
  // publish to ingest queue for downstream processing
  await publishToIngest('order', order);
}

async function saveRawProduct(storeId, product){
  try{
    const client = getClient();
    await client.connect();
    const text = `INSERT INTO raw_products (store_id, product_id, data) VALUES ($1, $2, $3)`;
    await client.query(text, [storeId, product.id || product.product_id || null, product]);
    await client.end();
  }catch(e){
    console.error('Postgres insert failed for product', e.message || e);
  }
  await publishToIngest('product', product);
}

module.exports = { saveRawOrder, saveRawProduct };
