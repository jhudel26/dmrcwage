require('dotenv').config();
const mysql = require('mysql2/promise');
const { getDbConfig } = require('./api/_db');
const { TRANCHE_DATA } = require('./api/_tranches');

async function seedTranches() {
  const connection = await mysql.createConnection(getDbConfig());
  console.log('Connected to database. Seeding tranche data...');

  try {
    for (const [regionId, sectors] of Object.entries(TRANCHE_DATA)) {
      for (const { sector, t1, t2 } of sectors) {
        const [schedules] = await connection.query(
          'SELECT id FROM wage_schedules WHERE region_id = ? ORDER BY date_effective DESC LIMIT 1',
          [regionId]
        );
        if (!schedules.length) {
          console.log(`  SKIP: No schedule for ${regionId}`);
          continue;
        }
        const scheduleId = schedules[0].id;

        await connection.query(
          `INSERT INTO wage_rates (schedule_id, sector, uses_tranches, single_amount, single_coverage)
           VALUES (?, ?, TRUE, ?, ?)
           ON DUPLICATE KEY UPDATE uses_tranches = TRUE, single_amount = VALUES(single_amount)`,
          [scheduleId, sector, t2.amount, t1.coverage]
        );

        const [rateRow] = await connection.query(
          'SELECT id FROM wage_rates WHERE schedule_id = ? AND sector = ?',
          [scheduleId, sector]
        );
        if (!rateRow.length) continue;
        const rateId = rateRow[0].id;

        await connection.query('DELETE FROM wage_tranches WHERE rate_id = ?', [rateId]);
        await connection.query(
          `INSERT INTO wage_tranches (rate_id, tranche_order, amount, effective_date, coverage)
           VALUES (?, 1, ?, ?, ?), (?, 2, ?, ?, ?)`,
          [rateId, t1.amount, t1.date, t1.coverage, rateId, t2.amount, t2.date, t2.coverage]
        );

        console.log(`  ✓ ${regionId} [${sector}] T1=₱${t1.amount} (${t1.date}) → T2=₱${t2.amount} (${t2.date})`);
      }
    }

    const [count] = await connection.query('SELECT COUNT(*) as cnt FROM wage_tranches');
    console.log(`\nDone! Total tranche records in DB: ${count[0].cnt}`);
  } finally {
    await connection.end();
  }
}

seedTranches().catch((err) => {
  console.error(err);
  process.exit(1);
});
