require('dotenv').config();
const { getPool } = require('./api/_db');
const { runSync } = require('./sync-nwpc-core');

async function main() {
  const pool = getPool();

  console.log('[NWPC Sync] Starting at', new Date().toISOString());
  try {
    const result = await runSync(pool);
    console.log('[NWPC Sync] Done:', JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('[NWPC Sync] Error:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
