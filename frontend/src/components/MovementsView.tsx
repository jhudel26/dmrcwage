import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { RateMovementsResponse } from '../types';

interface MovementsViewProps {
  movementsData: RateMovementsResponse;
}

export function MovementsView({ movementsData }: MovementsViewProps) {
  const [movementSearch, setMovementSearch] = useState('');

  const filteredMovements = useMemo(() => {
    if (!movementSearch.trim()) return movementsData.movements;
    const q = movementSearch.toLowerCase();
    return movementsData.movements.filter(
      m =>
        m.regionName.toLowerCase().includes(q) ||
        m.currentWageOrder.toLowerCase().includes(q) ||
        m.previousWageOrder.toLowerCase().includes(q)
    );
  }, [movementsData, movementSearch]);

  const summaryCards = [
    { label: 'Total Increases', value: movementsData.summary.totalIncreases, sub: 'Recorded adjustments', color: 'text-emerald-700' },
    { label: 'Average Increase', value: `${movementsData.summary.avgIncrease}%`, sub: 'Growth rate', color: 'text-blue-700' },
    { label: 'Regions Changed', value: movementsData.summary.regionsChanged, sub: 'Active adjustments', color: 'text-indigo-700' },
    { label: 'Last Movement', value: `${movementsData.summary.lastMovementDays}d ago`, sub: 'Days since effectivity', color: 'text-gray-700' }
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Rate Movements</h2>
          <p className="text-sm text-gray-500 mt-0.5">Historical wage adjustments and tranche progressions</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Filter movements..."
            value={movementSearch}
            onChange={e => setMovementSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((c, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="text-xs font-medium text-gray-500 mb-2">{c.label}</div>
            <div className={`text-2xl font-bold ${c.color}`}>{c.value}</div>
            <div className="text-xs text-gray-400 mt-1">{c.sub}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">Wage Movement History</h3>
          <span className="text-xs text-gray-400">{filteredMovements.length} movements</span>
        </div>
        {filteredMovements.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">No wage movements found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs font-medium text-gray-500 uppercase tracking-wide">
                  <th className="text-left py-3 px-5">Region</th>
                  <th className="text-left py-3 px-3">Previous Order</th>
                  <th className="text-right py-3 px-3">Prev. Rate</th>
                  <th className="text-right py-3 px-3">Current Rate</th>
                  <th className="text-right py-3 px-3">Change</th>
                  <th className="text-left py-3 px-3">Effective</th>
                  <th className="text-left py-3 px-5">Current Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredMovements.map((m, i) => {
                  const hasChange = m.change !== null && m.changePercent !== null;
                  const isPos = hasChange && m.change! > 0;
                  const isNeg = hasChange && m.change! < 0;
                  return (
                    <tr key={i} className="hover:bg-gray-50 transition">
                      <td className="py-3 px-5 font-medium text-gray-900 max-w-[200px]">{m.regionName}</td>
                      <td className="py-3 px-3 font-mono text-xs text-gray-400">{m.previousWageOrder}</td>
                      <td className="py-3 px-3 text-right text-gray-400">
                        {m.previousAmount !== null ? `₱${m.previousAmount.toLocaleString()}` : '—'}
                      </td>
                      <td className="py-3 px-3 text-right font-semibold text-gray-900">
                        ₱{m.currentAmount.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-right">
                        {hasChange ? (
                          <span
                            className={`font-semibold text-xs px-2 py-0.5 rounded ${
                              isPos
                                ? 'text-emerald-700 bg-emerald-50'
                                : isNeg
                                ? 'text-red-600 bg-red-50'
                                : 'text-gray-500 bg-gray-100'
                            }`}
                          >
                            {isPos ? '+' : isNeg ? '-' : ''}₱{Math.abs(m.change!)} ({isPos ? '+' : ''}
                            {m.changePercent}%)
                          </span>
                        ) : (
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded font-medium">
                            {m.status}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs text-gray-400">{m.currentEffectiveDate || '—'}</td>
                      <td className="py-3 px-5 font-mono text-xs text-gray-500">{m.currentWageOrder}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
