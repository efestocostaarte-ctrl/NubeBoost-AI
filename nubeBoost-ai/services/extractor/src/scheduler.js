const cron = require('node-cron');
const TiendanubeClient = require('./tiendanube.client');
const Redis = require('ioredis');
const { saveRawOrder, saveRawProduct } = require('./storage');

const redis = new Redis({ host: process.env.REDIS_HOST || 'redis' });

async function extractAndStore(){
  const storeId = process.env.TIENDANUBE_STORE_ID || 'demo_store_hackathon';
  const accessToken = process.env.TIENDANUBE_ACCESS_TOKEN || 'demo_token';
  const client = new TiendanubeClient({ accessToken, storeId });
  const now = new Date();
  const from = new Date(now.getTime() - 24*60*60*1000).toISOString();
  const to = now.toISOString();
  try{
    console.log(`Extracting orders for ${storeId} from ${from} to ${to}`);
    const orders = await client.getAllOrders(from, to);
    for(const o of orders){
      try{ await saveRawOrder(storeId, o); }catch(e){ console.error('saveRawOrder error', e.message); }
    }
    console.log(`Extracted ${orders.length} orders`);

    console.log(`Extracting products for ${storeId}`);
    const products = await client.getAllProducts();
    for(const p of products){
      try{ await saveRawProduct(storeId, p); }catch(e){ console.error('saveRawProduct error', e.message); }
    }
    console.log(`Extracted ${products.length} products`);

    await redis.publish('extraction:complete', JSON.stringify({ store_id: storeId, orders: orders.length, products: products.length }));
  }catch(err){
    console.error('Extraction failed', err.message || err);
  }
}

cron.schedule('0 * * * *', () => {
  extractAndStore().catch(e=>console.error('Extraction error', e));
});

// run once at start
extractAndStore().catch(e=>console.error(e));
