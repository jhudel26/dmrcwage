import * as XLSX from 'xlsx';
import { Region, SectorRate, Tranche } from '../types';

export function getEffectiveRate(rate?: SectorRate): { current: number | null; nextTranche: Tranche | null } {
  if (!rate) return { current: null, nextTranche: null };
  if (rate.tranches && rate.tranches.length > 0) {
    const currentTranches = rate.tranches.filter(t => t.status === 'current');
    const upcomingTranches = rate.tranches.filter(t => t.status === 'upcoming');
    const current = currentTranches.length > 0
      ? Math.max(...currentTranches.map(t => t.amount))
      : rate.tranches[0].amount;
    const nextTranche = upcomingTranches.length > 0 ? upcomingTranches[0] : null;
    return { current, nextTranche };
  }
  return { current: rate.amount, nextTranche: null };
}

export function getSectorRate(region: Region, type: 'Non-Agriculture' | 'Agriculture') {
  return getEffectiveRate(region.rates.find(r => r.type === type));
}

const UNIFIED_SECTOR_REGIONS = new Set([
  'car', 'region2', 'region2-municipalities', 'region4b', 'region5', 'region7-A', 'region7-B', 'region10', 'region13'
]);

export function isUnifiedSectorRegion(region: Region): boolean {
  if (!UNIFIED_SECTOR_REGIONS.has(region.id)) return false;
  const na = getSectorRate(region, 'Non-Agriculture');
  const ag = getSectorRate(region, 'Agriculture');
  return na.current !== null && na.current === ag.current;
}

function csvCell(val: unknown): string {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportRegionsJSON(regions: Region[]) {
  const blob = new Blob([JSON.stringify(regions, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `wage-rates-${new Date().toISOString().slice(0, 10)}.json`);
}

export function exportRegionsExcel(regions: Region[]) {
  const rows = regions.map(r => ({
    'Region': r.name,
    'Wage Order': r.wageOrder,
    'Date Effective': r.dateEffective,
    'Non-Agriculture (₱)': getSectorRate(r, 'Non-Agriculture').current ?? '',
    'Agriculture (₱)': getSectorRate(r, 'Agriculture').current ?? '',
    'Notes': r.notes
  }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), 'Wage Rates');
  XLSX.writeFile(wb, `wage-rates-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export function exportRegionsCSV(regions: Region[]) {
  const header = ['Region', 'Wage Order', 'Date Effective', 'Non-Agriculture (PHP)', 'Agriculture (PHP)', 'Notes'].join(',');
  const lines = regions.map(r => [
    csvCell(r.name),
    csvCell(r.wageOrder),
    csvCell(r.dateEffective),
    csvCell(getSectorRate(r, 'Non-Agriculture').current ?? ''),
    csvCell(getSectorRate(r, 'Agriculture').current ?? ''),
    csvCell(r.notes)
  ].join(','));
  const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `wage-rates-${new Date().toISOString().slice(0, 10)}.csv`);
}
