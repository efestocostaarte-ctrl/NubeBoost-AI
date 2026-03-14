const storeCounters = new Map();
const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_PER_WINDOW = 100;

module.exports = function rateLimit(req, res, next){
  const store = req.headers['x-store-id'] || req.query.store_id || 'anonymous';
  const now = Date.now();
  if(!storeCounters.has(store)){
    storeCounters.set(store, {count:1, start: now});
    return next();
  }
  const s = storeCounters.get(store);
  if(now - s.start > WINDOW_MS){
    storeCounters.set(store, { count: 1, start: now });
    return next();
  }
  if(s.count >= MAX_PER_WINDOW) return res.status(429).json({ error: 'Rate limit exceeded' });
  s.count++;
  return next();
};
