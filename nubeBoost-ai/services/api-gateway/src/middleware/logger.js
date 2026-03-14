module.exports = function logger(req, res, next){
  const ts = new Date().toISOString();
  const store = req.headers['x-store-id'] || req.query.store_id || '-';
  console.log(`[${ts}] ${req.method} ${req.path} store=${store}`);
  next();
};
