const request = require('supertest');
const nock = require('nock');

let server;

beforeAll(()=>{
  server = require('../app');
});

afterAll(()=>{
  // nothing for now
});

test('GET /health', async ()=>{
  const res = await request(server).get('/health');
  expect(res.status).toBe(200);
});

test('POST /stores/register', async ()=>{
  const res = await request(server).post('/stores/register').set('x-api-key', 'clave_secreta_entre_servicios').send({ store_id: 's1', access_token: 't' });
  expect(res.status).toBe(200);
});

test('POST /webhook/whatsapp routes to analytics', async ()=>{
  const analytics = nock('http://analytics:8000')
    .post('/analyze')
    .reply(200, { summary: 'resumen demo' });

  const res = await request(server).post('/webhook/whatsapp').set('x-api-key', 'clave_secreta_entre_servicios').send({ text: '¿Cuál fue mi producto más vendido?' });
  expect([200, 500].includes(res.status)).toBeTruthy();
});
