const { getPool } = require('./_db');
const { TRANCHE_DATA, getTodayPhtIso, toIsoDate, cleanWageOrder } = require('./_tranches');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');

  const pool = getPool();
  try {
    const [regions] = await pool.query(`
      SELECT r.id, r.name, r.notes, r.sort_order,
             ws.id as schedule_id, ws.wage_order, ws.date_effective, ws.pdf_url
      FROM regions r
      LEFT JOIN wage_schedules ws ON r.id = ws.region_id
      ORDER BY r.sort_order ASC, ws.date_effective DESC, (ws.source = 'nwpc_sync') DESC, ws.id DESC
    `);

    const [rates] = await pool.query(`
      SELECT wr.id as rate_id, wr.schedule_id, wr.sector,
             wr.uses_tranches, wr.single_amount, wr.single_coverage
      FROM wage_rates wr
      ORDER BY wr.schedule_id, wr.sector
    `);

    const [tranches] = await pool.query(`
      SELECT wt.rate_id, wt.tranche_order, wt.amount,
             wt.effective_date, wt.coverage
      FROM wage_tranches wt
      ORDER BY wt.rate_id, wt.tranche_order
    `);

    const [lastUpdateEvent] = await pool.query(
      'SELECT last_updated FROM update_events ORDER BY id DESC LIMIT 1'
    );

    const todayPht = getTodayPhtIso();

    // Build tranche lookup by rate_id
    const tranchesByRateId = {};
    for (const t of tranches) {
      if (!tranchesByRateId[t.rate_id]) tranchesByRateId[t.rate_id] = [];
      const effectiveDate = toIsoDate(t.effective_date);
      tranchesByRateId[t.rate_id].push({
        order: t.tranche_order,
        amount: parseFloat(t.amount),
        effectiveDate,
        coverage: t.coverage || '',
        status: effectiveDate && effectiveDate <= todayPht ? 'current' : 'upcoming'
      });
    }

    // Build region map and schedule lookup map
    const regionMap = new Map();
    const scheduleById = new Map();

    for (const row of regions) {
      const cleanedWo = cleanWageOrder(row.wage_order);
      if (!regionMap.has(row.id)) {
        regionMap.set(row.id, {
          id: row.id,
          name: row.name,
          notes: row.notes || '',
          wageOrder: cleanedWo,
          dateEffective: toIsoDate(row.date_effective),
          pdfUrl: row.pdf_url || null,
          rates: [],
          wageSchedules: []
        });
      }
      const reg = regionMap.get(row.id);
      if (row.schedule_id && row.wage_order && !scheduleById.has(row.schedule_id)) {
        const sched = {
          id: row.schedule_id,
          regionId: row.id,
          wageOrder: cleanedWo,
          dateEffective: toIsoDate(row.date_effective),
          pdfUrl: row.pdf_url || null,
          rates: []
        };
        reg.wageSchedules.push(sched);
        scheduleById.set(row.schedule_id, sched);
      }
    }

    // Attach rates with tranches to schedules in O(rates)
    for (const rate of rates) {
      const schedule = scheduleById.get(rate.schedule_id);
      if (!schedule) continue;

      const dbTranches = tranchesByRateId[rate.rate_id] || [];
      const regionTranches = TRANCHE_DATA[schedule.regionId];
      const trancheDef = regionTranches
        ? regionTranches.find(td => td.sector === rate.sector)
        : null;

      let builtTranches = dbTranches;
      if (dbTranches.length === 0 && trancheDef) {
        builtTranches = [
          {
            order: 1,
            amount: trancheDef.t1.amount,
            effectiveDate: trancheDef.t1.date,
            coverage: rate.single_coverage || trancheDef.t1.coverage || '',
            status: trancheDef.t1.date <= todayPht ? 'current' : 'upcoming'
          },
          {
            order: 2,
            amount: trancheDef.t2.amount,
            effectiveDate: trancheDef.t2.date,
            coverage: rate.single_coverage || trancheDef.t2.coverage || '',
            status: trancheDef.t2.date <= todayPht ? 'current' : 'upcoming'
          }
        ];
      }

      schedule.rates.push({
        type: rate.sector,
        amount: rate.single_amount ? parseFloat(rate.single_amount) : null,
        coverage: rate.single_coverage || '',
        tranches: builtTranches
      });
    }

    const regionList = Array.from(regionMap.values()).map(r => {
      if (r.wageSchedules.length > 0) {
        const active =
          r.wageSchedules.find(s => (!s.dateEffective || s.dateEffective <= todayPht) && s.rates.length > 0) ||
          r.wageSchedules.find(s => s.rates.length > 0) ||
          r.wageSchedules[0];

        const futureSchedules = r.wageSchedules
          .filter(s => s.dateEffective && s.dateEffective > todayPht && s.rates.length > 0 && s.id !== active.id)
          .sort((a, b) => a.dateEffective.localeCompare(b.dateEffective));

        r.rates = active.rates.map(rt => {
          if (!futureSchedules.length) return rt;
          const upcoming = [];
          for (const fs of futureSchedules) {
            const match = fs.rates.find(fr => fr.type === rt.type);
            if (!match) continue;
            if (match.tranches && match.tranches.length > 0) {
              for (const t of match.tranches) upcoming.push({ ...t, status: 'upcoming' });
            } else if (match.amount) {
              upcoming.push({
                order: upcoming.length + 1,
                amount: match.amount,
                effectiveDate: fs.dateEffective,
                coverage: match.coverage || '',
                status: 'upcoming'
              });
            }
          }
          if (!upcoming.length) return rt;
          const baseTranches = rt.tranches && rt.tranches.length > 0
            ? rt.tranches
            : (rt.amount ? [{ order: 1, amount: rt.amount, effectiveDate: active.dateEffective, coverage: rt.coverage || '', status: 'current' }] : []);
          const merged = [...baseTranches, ...upcoming.map((u, idx) => ({ ...u, order: baseTranches.length + idx + 1 }))];
          return { ...rt, tranches: merged };
        });

        r.wageOrder = active.wageOrder;
        r.dateEffective = active.dateEffective;
        r.pdfUrl = active.pdfUrl;
      }

      // Strip internal helper field before serializing
      r.wageSchedules = r.wageSchedules.map(({ regionId: _rid, ...rest }) => rest);
      return r;
    });

    // Compute metrics using current tranche amounts
    let highestWage = 0, totalWageSum = 0, nonAgriCount = 0, updatedThisYear = 0;
    const currentYear = todayPht.slice(0, 4);
    for (const r of regionList) {
      const na = r.rates.find(rt => rt.type === 'Non-Agriculture');
      let wage = 0;
      if (na) {
        if (na.tranches && na.tranches.length > 0) {
          const curT = na.tranches.filter(t => t.status === 'current');
          wage = curT.length > 0 ? Math.max(...curT.map(t => t.amount)) : na.tranches[0].amount;
        } else if (na.amount) wage = na.amount;
      }
      if (wage > highestWage) highestWage = wage;
      if (wage > 0) { totalWageSum += wage; nonAgriCount++; }
      if (r.dateEffective && r.dateEffective.startsWith(currentYear)) updatedThisYear++;
    }

    res.json({
      lastUpdated: lastUpdateEvent.length > 0 ? lastUpdateEvent[0].last_updated : new Date(),
      metrics: {
        totalRegions: regionList.length,
        highestWage,
        averageWage: nonAgriCount > 0 ? Math.round(totalWageSum / nonAgriCount) : 0,
        updatedThisYear
      },
      regions: regionList
    });
  } catch (err) {
    console.error('GET /api/wages error:', err);
    res.status(500).json({ error: 'Failed to fetch wage data' });
  }
};
