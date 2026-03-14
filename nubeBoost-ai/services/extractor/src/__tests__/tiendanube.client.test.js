const nock = require('nock');
const TiendanubeClient = require('../tiendanube.client');

describe('TiendanubeClient', ()=>{
  afterEach(()=> nock.cleanAll());

  test('getAllProducts handles pagination', async ()=>{
    const storeId = 'demo';
    const base = `https://api.tiendanube.com/v1/${storeId}`;
    nock(base)
      .get('/products')
      .query({ page: 1, per_page: 50 })
      .reply(200, [{ id: 'p1' }]);

    const client = new TiendanubeClient({ accessToken: 't', storeId, rateLimitPerMin: 1000 });
    const all = await client.getAllProducts();
    expect(all).toHaveLength(1);
    expect(all[0].id).toBe('p1');
  });

  test('retries on 429', async ()=>{
    const storeId = 'demo2';
    const base = `https://api.tiendanube.com/v1/${storeId}`;
    // First call returns 429
    nock(base)
      .get('/products')
      .query({ page: '1', per_page: '50' })
      .reply(429, '');

    // Second call succeeds
    nock(base)
      .get('/products')
      .query({ page: '1', per_page: '50' })
      .reply(200, [{ id: 'pX' }]);

    const client = new TiendanubeClient({ accessToken: 't', storeId, rateLimitPerMin: 1000 });
    const all = await client.getAllProducts();
    expect(all).toHaveLength(1);
    expect(all[0].id).toBe('pX');
  });
});
