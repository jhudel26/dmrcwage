// Shared canonical tranche definitions and date/string helpers for API & seed scripts

const TRANCHE_DATA = {
  'ncr': [
    { sector: 'Non-Agriculture', t1: { amount: 755, date: '2026-09-26', coverage: 'Non-agriculture, industrial/commercial (NCR)' }, t2: { amount: 780, date: '2027-01-20', coverage: 'Non-agriculture, industrial/commercial (NCR)' } },
    { sector: 'Agriculture',     t1: { amount: 718, date: '2026-09-26', coverage: 'Agriculture (Plantation & Non-Plantation)' }, t2: { amount: 743, date: '2027-01-20', coverage: 'Agriculture (Plantation & Non-Plantation)' } }
  ],
  'region3': [
    { sector: 'Non-Agriculture', t1: { amount: 570, date: '2025-10-30', coverage: 'Non-agriculture, industrial/commercial (Central Luzon)' }, t2: { amount: 600, date: '2026-04-16', coverage: 'Non-agriculture, industrial/commercial (Central Luzon)' } },
    { sector: 'Agriculture',     t1: { amount: 540, date: '2025-10-30', coverage: 'Agriculture (Plantation & Non-Plantation)' }, t2: { amount: 570, date: '2026-04-16', coverage: 'Agriculture (Plantation & Non-Plantation)' } }
  ],
  'region3-aurora': [
    { sector: 'Non-Agriculture', t1: { amount: 530, date: '2025-10-30', coverage: 'Non-agriculture, industrial/commercial (Aurora)' }, t2: { amount: 560, date: '2026-04-16', coverage: 'Non-agriculture, industrial/commercial (Aurora)' } },
    { sector: 'Agriculture',     t1: { amount: 515, date: '2025-10-30', coverage: 'Agriculture (Aurora)' }, t2: { amount: 545, date: '2026-04-16', coverage: 'Agriculture (Aurora)' } }
  ],
  'region5': [
    { sector: 'Non-Agriculture', t1: { amount: 455, date: '2026-04-08', coverage: 'Non-agriculture, industrial/commercial' }, t2: { amount: 480, date: '2026-12-01', coverage: 'Non-agriculture, industrial/commercial' } },
    { sector: 'Agriculture',     t1: { amount: 455, date: '2026-04-08', coverage: 'Agriculture (Plantation & Non-Plantation)' }, t2: { amount: 480, date: '2026-12-01', coverage: 'Agriculture (Plantation & Non-Plantation)' } }
  ],
  'region8': [
    { sector: 'Non-Agriculture', t1: { amount: 452, date: '2025-12-08', coverage: 'Non-agriculture, industrial/commercial' }, t2: { amount: 470, date: '2026-06-01', coverage: 'Non-agriculture, industrial/commercial' } },
    { sector: 'Agriculture',     t1: { amount: 422, date: '2025-12-08', coverage: 'Agriculture (Plantation & Non-Plantation)' }, t2: { amount: 440, date: '2026-06-01', coverage: 'Agriculture (Plantation & Non-Plantation)' } }
  ],
  'region9': [
    { sector: 'Non-Agriculture', t1: { amount: 439, date: '2026-01-01', coverage: 'Non-agriculture, industrial/commercial' }, t2: { amount: 464, date: '2026-06-01', coverage: 'Non-agriculture, industrial/commercial' } },
    { sector: 'Agriculture',     t1: { amount: 426, date: '2026-01-01', coverage: 'Agriculture (Plantation & Non-Plantation)' }, t2: { amount: 451, date: '2026-06-01', coverage: 'Agriculture (Plantation & Non-Plantation)' } }
  ],
  'region10': [
    { sector: 'Non-Agriculture', t1: { amount: 486, date: '2026-01-16', coverage: 'Non-agriculture, Category I' }, t2: { amount: 500, date: '2026-05-01', coverage: 'Non-agriculture, Category I' } },
    { sector: 'Agriculture',     t1: { amount: 486, date: '2026-01-16', coverage: 'Agriculture (Plantation & Non-Plantation)' }, t2: { amount: 500, date: '2026-05-01', coverage: 'Agriculture (Plantation & Non-Plantation)' } }
  ],
  'region11': [
    { sector: 'Non-Agriculture', t1: { amount: 525, date: '2026-03-13', coverage: 'Non-agriculture, industrial/commercial' }, t2: { amount: 540, date: '2026-09-01', coverage: 'Non-agriculture, industrial/commercial' } },
    { sector: 'Agriculture',     t1: { amount: 515, date: '2026-03-13', coverage: 'Agriculture (Plantation & Non-Plantation)' }, t2: { amount: 525, date: '2026-09-01', coverage: 'Agriculture (Plantation & Non-Plantation)' } }
  ],
  'region12': [
    { sector: 'Non-Agriculture', t1: { amount: 476, date: '2026-11-22', coverage: 'Non-agriculture, industrial/commercial' }, t2: { amount: 501, date: '2027-01-01', coverage: 'Non-agriculture, industrial/commercial' } },
    { sector: 'Agriculture',     t1: { amount: 459, date: '2026-11-22', coverage: 'Agriculture (Plantation & Non-Plantation)' }, t2: { amount: 484, date: '2027-01-01', coverage: 'Agriculture (Plantation & Non-Plantation)' } }
  ],
  'region13': [
    { sector: 'Non-Agriculture', t1: { amount: 455, date: '2026-01-03', coverage: 'Non-agriculture, industrial/commercial' }, t2: { amount: 475, date: '2026-05-01', coverage: 'Non-agriculture, industrial/commercial' } },
    { sector: 'Agriculture',     t1: { amount: 455, date: '2026-01-03', coverage: 'Agriculture (Plantation & Non-Plantation)' }, t2: { amount: 475, date: '2026-05-01', coverage: 'Agriculture (Plantation & Non-Plantation)' } }
  ],
  'barmm-a': [
    { sector: 'Non-Agriculture', t1: { amount: 436, date: '2026-08-06', coverage: 'Non-agriculture, industrial/commercial (Cotabato City)' }, t2: { amount: 461, date: '2026-12-01', coverage: 'Non-agriculture, industrial/commercial (Cotabato City)' } },
    { sector: 'Agriculture',     t1: { amount: 411, date: '2026-08-06', coverage: 'Agriculture (Cotabato City)' }, t2: { amount: 436, date: '2026-12-01', coverage: 'Agriculture (Cotabato City)' } }
  ],
  'barmm-b': [
    { sector: 'Non-Agriculture', t1: { amount: 411, date: '2026-08-06', coverage: 'Non-agriculture, industrial/commercial (SGA)' }, t2: { amount: 436, date: '2026-12-01', coverage: 'Non-agriculture, industrial/commercial (SGA)' } },
    { sector: 'Agriculture',     t1: { amount: 401, date: '2026-08-06', coverage: 'Agriculture (SGA)' }, t2: { amount: 426, date: '2026-12-01', coverage: 'Agriculture (SGA)' } }
  ],
  'barmm-c': [
    { sector: 'Non-Agriculture', t1: { amount: 411, date: '2026-08-06', coverage: 'Non-agriculture, industrial/commercial (Maguindanao/Basilan/Sulu/Tawi-Tawi/Lanao del Sur)' }, t2: { amount: 436, date: '2026-12-01', coverage: 'Non-agriculture, industrial/commercial' } },
    { sector: 'Agriculture',     t1: { amount: 401, date: '2026-08-06', coverage: 'Agriculture' }, t2: { amount: 426, date: '2026-12-01', coverage: 'Agriculture' } }
  ]
};

/** Returns current date in Philippine Standard Time (UTC+8) as YYYY-MM-DD. */
function getTodayPhtIso() {
  return new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** Normalizes a Date or date string to YYYY-MM-DD without timezone shifts. */
function toIsoDate(val) {
  if (!val) return '';
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val)) {
    return val.slice(0, 10);
  }
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

/** Strips trailing footnote markers like " a/" from NWPC wage order strings. */
function cleanWageOrder(wo, fallback = 'N/A') {
  return (wo || fallback).replace(/\s+[a-z]\/$/i, '').trim();
}

module.exports = { TRANCHE_DATA, getTodayPhtIso, toIsoDate, cleanWageOrder };
