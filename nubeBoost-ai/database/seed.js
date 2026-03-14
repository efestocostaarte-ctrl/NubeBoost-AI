const { Client } = require('pg');
const fs = require('fs');

async function run(){
  const client = new Client({
    host: process.env.POSTGRES_HOST || 'postgres',
    user: process.env.POSTGRES_USER || 'nubeBoost_user',
    password: process.env.POSTGRES_PASSWORD || 'cambia_esto_en_produccion',
    database: process.env.POSTGRES_DB || 'nubeBoost'
  });
  await client.connect();
  const files = fs.readdirSync('./database/migrations').filter(f=>f.endsWith('.sql'));
  for(const f of files){
    const sql = fs.readFileSync(`./database/migrations/${f}`).toString();
    console.log('Running migration', f);
    await client.query(sql);
  }
  console.log('Seed complete');
  await client.end();
}

run().catch(e=>{ console.error(e); process.exit(1); });
