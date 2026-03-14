module.exports = function auth(req, res, next){
  const apiKey = req.headers['x-api-key'] || req.query.api_key;
  const internal = process.env.API_INTERNAL_SECRET || 'clave_secreta_entre_servicios';
  if(apiKey && apiKey === internal) return next();
  // Allow health and public endpoints
  if(req.path === '/health' || req.path.startsWith('/webhook')) return next();
  return res.status(401).json({ error: 'Unauthorized' });
};
