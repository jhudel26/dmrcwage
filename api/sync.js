const { getPool } = require('./_db');
const { runSync } = require('../sync-nwpc-core');
const jwt = require('jsonwebtoken');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-cron-secret');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const CRON_SECRET = process.env.CRON_SECRET;
  const JWT_SECRET = process.env.JWT_SECRET;

  // Accept: cron secret via header only (never query params)
  const cronProvided = req.headers['x-cron-secret'];
  const validCron = Boolean(CRON_SECRET && cronProvided && cronProvided === CRON_SECRET);

  // Accept: valid admin JWT via Authorization: Bearer <token>
  let validJwt = false;
  const authHeader = req.headers['authorization'] || '';
  if (JWT_SECRET && authHeader.startsWith('Bearer ')) {
    try {
      const payload = jwt.verify(authHeader.slice(7), JWT_SECRET);
      if (payload && payload.role === 'admin') validJwt = true;
    } catch {
      // invalid/expired token — fall through
    }
  }

  if (!validCron && !validJwt) {
    return res.status(401).json({ success: false, error: 'Unauthorized – invalid or missing credentials' });
  }

  const pool = getPool();
  const force = req.query?.force === '1' || req.query?.force === 'true';
  try {
    const result = await runSync(pool, { force });
    res.json({ success: true, timestamp: new Date(), ...result });
  } catch (err) {
    console.error('POST /api/sync error:', err);
    res.status(500).json({ success: false, error: 'Sync failed' });
  }
};
