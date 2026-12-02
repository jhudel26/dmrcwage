import { useMemo, useState } from 'react';
import { ArrowLeftRight, ChevronDown } from 'lucide-react';
import { Region } from '../types';
import { getSectorRate } from '../utils/wageUtils';

interface CompareViewProps {
  regions: Region[];
}

export function CompareView({ regions }: CompareViewProps) {
  const [compareRegion1, setCompareRegion1] = useState<string>('ncr');
  const [compareRegion2, setCompareRegion2] = useState<string>('region4a');

  const comparisonResults = useMemo(() => {
    const r1 = regions.find(r => r.id === compareRegion1) || regions[0];
    const r2 = regions.find(r => r.id === compareRegion2) || regions[1] || regions[0];
    if (!r1 || !r2) return null;

    const w1 = getSectorRate(r1, 'Non-Agriculture').current || 0;
    const w2 = getSectorRate(r2, 'Non-Agriculture').current || 0;
    const a1 = getSectorRate(r1, 'Agriculture').current || 0;
    const a2 = getSectorRate(r2, 'Agriculture').current || 0;

    const diff = Math.abs(w1 - w2);
    const variance = ((diff / (Math.min(w1, w2) || 1)) * 100).toFixed(1);
    const agriDiff = Math.abs(a1 - a2);
    const agriVariance = ((agriDiff / (Math.min(a1, a2) || 1)) * 100).toFixed(1);
    const maxWage = Math.max(w1, w2, a1, a2, 1);

    return { r1, r2, w1, w2, a1, a2, diff, variance, agriDiff, agriVariance, maxWage };
  }, [regions, compareRegion1, compareRegion2]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Compare Regions</h2>
        <p className="text-sm text-gray-500 mt-0.5">Side-by-side wage comparison between any two regions</p>
      </div>

      <div className="w-full">
        <div className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Region A</label>
              <div className="relative">
                <select
                  value={compareRegion1}
                  onChange={e => setCompareRegion1(e.target.value)}
                  className="w-full appearance-none py-2.5 pl-3 pr-8 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {regions.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <button
              onClick={() => {
                setCompareRegion1(compareRegion2);
                setCompareRegion2(compareRegion1);
              }}
              title="Swap regions"
              className="p-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition self-center sm:self-auto"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>

            <div className="flex-1">
              <label className="block text-xs font-medium text-gray-500 mb-1.5">Region B</label>
              <div className="relative">
                <select
                  value={compareRegion2}
                  onChange={e => setCompareRegion2(e.target.value)}
                  className="w-full appearance-none py-2.5 pl-3 pr-8 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  {regions.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {comparisonResults && (
            <div className="space-y-5 pt-3 border-t border-gray-100">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2.5">
                    Non-Agriculture Daily Rate
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { r: comparisonResults.r1, w: comparisonResults.w1, barColor: 'bg-blue-600', boxClass: 'bg-blue-50 border-blue-100 text-blue-800' },
                      { r: comparisonResults.r2, w: comparisonResults.w2, barColor: 'bg-indigo-600', boxClass: 'bg-indigo-50 border-indigo-100 text-indigo-800' }
                    ].map(({ r, w, barColor, boxClass }, i) => (
                      <div key={i} className={`p-4 rounded-xl border ${boxClass}`}>
                        <div className="text-xs font-medium opacity-80 mb-1.5 truncate" title={r.name}>{r.name}</div>
                        <div className="text-3xl font-bold">₱{w}</div>
                        <div className="w-full h-1.5 bg-white/70 rounded-full mt-3 overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full ${barColor}`}
                            style={{ width: `${Math.round((w / comparisonResults.maxWage) * 100)}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-gray-500 mt-2 font-mono">
                          {r.wageOrder} · Eff. {r.dateEffective || '—'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2.5">
                    Agriculture Daily Rate
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { r: comparisonResults.r1, w: comparisonResults.a1, barColor: 'bg-emerald-600', boxClass: 'bg-emerald-50/70 border-emerald-100 text-emerald-900' },
                      { r: comparisonResults.r2, w: comparisonResults.a2, barColor: 'bg-teal-600', boxClass: 'bg-teal-50/70 border-teal-100 text-teal-900' }
                    ].map(({ r, w, barColor, boxClass }, i) => (
                      <div key={i} className={`p-4 rounded-xl border ${boxClass}`}>
                        <div className="text-xs font-medium opacity-80 mb-1.5 truncate" title={r.name}>{r.name}</div>
                        <div className="text-3xl font-bold">₱{w}</div>
                        <div className="w-full h-1.5 bg-white/70 rounded-full mt-3 overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full ${barColor}`}
                            style={{ width: `${Math.round((w / comparisonResults.maxWage) * 100)}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-gray-500 mt-2 font-mono">
                          {r.wageOrder} · Eff. {r.dateEffective || '—'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="text-xs text-gray-500 font-medium">Non-Agri Difference</div>
                  <div className="text-2xl font-bold text-gray-900 mt-1">₱{comparisonResults.diff}</div>
                  <div className="text-xs text-gray-400 mt-0.5">per day</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="text-xs text-gray-500 font-medium">Non-Agri Variance</div>
                  <div className="text-2xl font-bold text-gray-900 mt-1">{comparisonResults.variance}%</div>
                  <div className="text-xs text-gray-400 mt-0.5">relative gap</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="text-xs text-gray-500 font-medium">Agriculture Difference</div>
                  <div className="text-2xl font-bold text-gray-900 mt-1">₱{comparisonResults.agriDiff}</div>
                  <div className="text-xs text-gray-400 mt-0.5">per day</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="text-xs text-gray-500 font-medium">Agriculture Variance</div>
                  <div className="text-2xl font-bold text-gray-900 mt-1">{comparisonResults.agriVariance}%</div>
                  <div className="text-xs text-gray-400 mt-0.5">relative gap</div>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-4">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  Projected Earnings (Non-Agriculture, 26 working days/month)
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-xs font-medium text-gray-500 border-b border-gray-100">
                        <th className="text-left py-2 pr-4">Region</th>
                        <th className="text-right py-2 px-3">Daily</th>
                        <th className="text-right py-2 px-3">Monthly</th>
                        <th className="text-right py-2 px-3">Annual (312d)</th>
                        <th className="text-left py-2 pl-3">Wage Order</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {[
                        { r: comparisonResults.r1, w: comparisonResults.w1 },
                        { r: comparisonResults.r2, w: comparisonResults.w2 }
                      ].map(({ r, w }, i) => (
                        <tr key={i} className="text-sm">
                          <td className="py-2.5 pr-4 font-medium text-gray-800 max-w-[200px] truncate">{r.name}</td>
                          <td className="py-2.5 px-3 text-right font-semibold text-blue-700">₱{w.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right text-gray-700">₱{(w * 26).toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right text-gray-700">₱{(w * 312).toLocaleString()}</td>
                          <td className="py-2.5 pl-3 font-mono text-xs text-gray-400">{r.wageOrder}</td>
                        </tr>
                      ))}
                      <tr className="text-xs text-gray-500 bg-gray-50">
                        <td className="py-2 pr-4 font-medium">Difference</td>
                        <td className="py-2 px-3 text-right font-semibold text-gray-700">
                          ₱{comparisonResults.diff.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right">₱{(comparisonResults.diff * 26).toLocaleString()}</td>
                        <td className="py-2 px-3 text-right">₱{(comparisonResults.diff * 312).toLocaleString()}</td>
                        <td className="py-2 pl-3 text-gray-400">{comparisonResults.variance}% gap</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
