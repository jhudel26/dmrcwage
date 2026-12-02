import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Search } from 'lucide-react';
import { Region } from '../types';
import {
  exportRegionsCSV,
  exportRegionsExcel,
  getSectorRate,
  isUnifiedSectorRegion
} from '../utils/wageUtils';

interface WagesViewProps {
  regions: Region[];
  onSelectRegion: (region: Region) => void;
}

type SortOption = 'az' | 'za' | 'highest' | 'lowest';
type SectorFilter = 'all' | 'Non-Agriculture' | 'Agriculture';

export function WagesView({ regions, onSelectRegion }: WagesViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('az');
  const [sectorFilter, setSectorFilter] = useState<SectorFilter>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredRegions = useMemo(() => {
    let list = [...regions];
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        r =>
          r.name.toLowerCase().includes(q) ||
          r.notes.toLowerCase().includes(q) ||
          r.wageOrder.toLowerCase().includes(q)
      );
    }
    if (sectorFilter !== 'all') {
      list = list.filter(r => r.rates.some(rt => rt.type === sectorFilter));
    }
    list.sort((a, b) => {
      const wA = getSectorRate(a, 'Non-Agriculture').current || 0;
      const wB = getSectorRate(b, 'Non-Agriculture').current || 0;
      if (sortOption === 'az') return a.name.localeCompare(b.name);
      if (sortOption === 'za') return b.name.localeCompare(a.name);
      if (sortOption === 'highest') return wB - wA;
      return wA - wB;
    });
    return list;
  }, [regions, searchTerm, sortOption, sectorFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Wage Rates</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {filteredRegions.length} regions · current statutory minimum daily rates
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => exportRegionsExcel(regions)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:border-gray-300 hover:text-gray-900 transition"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
          </button>
          <button
            onClick={() => exportRegionsCSV(regions)}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:border-gray-300 hover:text-gray-900 transition"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-3 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search region, city, wage order..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={sectorFilter}
            onChange={e => setSectorFilter(e.target.value as SectorFilter)}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 focus:outline-none cursor-pointer"
          >
            <option value="all">All Sectors</option>
            <option value="Non-Agriculture">Non-Agriculture</option>
            <option value="Agriculture">Agriculture</option>
          </select>
          <select
            value={sortOption}
            onChange={e => setSortOption(e.target.value as SortOption)}
            className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-700 focus:outline-none cursor-pointer"
          >
            <option value="az">Name A–Z</option>
            <option value="za">Name Z–A</option>
            <option value="highest">Highest First</option>
            <option value="lowest">Lowest First</option>
          </select>
          <div className="flex bg-gray-100 p-0.5 rounded-lg">
            {(['grid', 'list'] as const).map(m => (
              <button
                key={m}
                onClick={() => setViewMode(m)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition ${
                  viewMode === m ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500'
                }`}
              >
                {m === 'grid' ? 'Grid' : 'List'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredRegions.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <p className="text-sm font-medium text-gray-700">No regions match &quot;{searchTerm}&quot;</p>
          <p className="text-xs text-gray-400 mt-1">Try a different keyword or reset your filters.</p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSectorFilter('all');
            }}
            className="mt-4 px-4 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredRegions.map(region => {
                const na = getSectorRate(region, 'Non-Agriculture');
                const ag = getSectorRate(region, 'Agriculture');
                const hasTranches = region.rates.some(r => r.tranches.length > 0);

                return (
                  <div
                    key={region.id}
                    onClick={() => onSelectRegion(region)}
                    className="bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-md transition cursor-pointer group overflow-hidden flex flex-col justify-between"
                  >
                    <div className="p-4 pb-3">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-[11px] font-mono font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                          {region.wageOrder}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {na.nextTranche && (
                            <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">
                              Next: ₱{na.nextTranche.amount}
                            </span>
                          )}
                          {hasTranches && (
                            <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-100 px-1.5 py-0.5 rounded">
                              Tranches
                            </span>
                          )}
                        </div>
                      </div>
                      <h4 className="font-semibold text-sm text-gray-900 group-hover:text-blue-700 leading-snug transition">
                        {region.name}
                      </h4>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-2 leading-relaxed">{region.notes}</p>
                    </div>
                    {isUnifiedSectorRegion(region) ? (
                      <div className="px-4 pb-4 border-t border-gray-50 pt-3">
                        <div className="text-[10px] font-medium text-gray-400 mb-0.5">All Sectors</div>
                        <div className="text-lg font-bold text-blue-700">₱{na.current ?? '—'}</div>
                      </div>
                    ) : (
                      <div className="px-4 pb-4 border-t border-gray-50 pt-3 grid grid-cols-2 gap-2">
                        <div>
                          <div className="text-[10px] font-medium text-gray-400 mb-0.5">Non-Agri</div>
                          <div className="text-lg font-bold text-blue-700">₱{na.current ?? '—'}</div>
                        </div>
                        <div>
                          <div className="text-[10px] font-medium text-gray-400 mb-0.5">Agriculture</div>
                          <div className="text-lg font-bold text-gray-700">₱{ag.current ?? '—'}</div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {viewMode === 'list' && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs font-medium text-gray-500 uppercase tracking-wide">
                      <th className="text-left py-3 px-4">Region</th>
                      <th className="text-left py-3 px-3">Wage Order</th>
                      <th className="text-left py-3 px-3">Effective</th>
                      <th className="text-right py-3 px-3">Non-Agri</th>
                      <th className="text-right py-3 px-3">Agri</th>
                      <th className="py-3 px-4" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredRegions.map(region => {
                      const na = getSectorRate(region, 'Non-Agriculture');
                      const ag = getSectorRate(region, 'Agriculture');
                      const unified = isUnifiedSectorRegion(region);
                      return (
                        <tr
                          key={region.id}
                          onClick={() => onSelectRegion(region)}
                          className="hover:bg-gray-50 cursor-pointer transition"
                        >
                          <td className="py-3 px-4 font-medium text-gray-900 max-w-xs">{region.name}</td>
                          <td className="py-3 px-3 font-mono text-xs text-gray-500">{region.wageOrder}</td>
                          <td className="py-3 px-3 text-xs text-gray-400">{region.dateEffective || '—'}</td>
                          <td className="py-3 px-3 text-right font-semibold text-blue-700">₱{na.current ?? '—'}</td>
                          <td className="py-3 px-3 text-right font-semibold text-gray-700">
                            {unified ? (
                              <span className="text-xs font-normal text-gray-400">All Sectors</span>
                            ) : (
                              `₱${ag.current ?? '—'}`
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="text-xs text-gray-400 hover:text-blue-600 transition">Details →</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
