const Redis = require('ioredis');
const redis = new Redis({ host: process.env.REDIS_HOST || 'redis' });

const STATES = { IDLE: 'IDLE', AWAITING_STORE_AUTH: 'AWAITING_STORE_AUTH', READY: 'READY', PROCESSING: 'PROCESSING' };

async function getSession(phone){
  const key = `session:${phone}`;
  const raw = await redis.get(key);
  if(!raw) return { phone, state: STATES.IDLE, updated_at: null };
  return JSON.parse(raw);
}

async function setSession(phone, session){
  const key = `session:${phone}`;
  session.updated_at = new Date().toISOString();
  await redis.set(key, JSON.stringify(session), 'EX', 60*30); // 30 minutes
}

async function clearSession(phone){
  await redis.del(`session:${phone}`);
}

module.exports = { getSession, setSession, clearSession, STATES };
