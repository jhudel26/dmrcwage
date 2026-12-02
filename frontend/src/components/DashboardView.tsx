import { useMemo } from 'react';
import { Bar } from 'react-chartjs-2';
import { ArrowRight, ArrowUpRight, BarChart2, CheckCircle2, Clock, MapPin } from 'lucide-react';
import { Region, WageDataResponse } from '../types';
import { getSectorRate } from '../utils/wageUtils';

interface DashboardViewProps {
  wageData: WageDataResponse;
  onSelectRegion: (region: Region) => void;
  onNavigateWages: () => void;
}

function shortLabel(name: string): string {
  if (name.includes('(NCR)')) return 'NCR';
  if (name.includes('(CAR)')) return 'CAR';
  if (name.includes('Extended Metro')) return 'IV-A Metro';
  if (name.includes('1st Class')) return 'IV-A 1st Cl.';
  if (name.includes('2nd to 5th')) return 'IV-A 2nd–5th';
  if (name.includes('Aurora')) return 'III-Aurora';
  if (name.includes('Central Luzon') || (name.includes('Region III') && !name.includes('Aurora'))) return 'III-CenLuz';
  if (name.includes('Region II') && name.includes('Cities')) return 'II-Cities';
  if (name.includes('Region II') && name.includes('Municipalities')) return 'II-Mun.';
  if (name.includes('Class A')) return 'VII-ClassA';
  if (name.includes('Class B')) return 'VII-ClassB';
  if (name.includes('Davao') || name.includes('Region XI')) return 'XI-Davao';
  const stripped = name.replace(/Region\s+/i, '').replace(/\s*\(.*?\)\s*/g, '').trim();
  return stripped || name;
}

export function DashboardView({ wageData, onSelectRegion, onNavigateWages }: DashboardViewProps) {
  const recentUpdatesList = useMemo(() => {
    return [...wageData.regions]
      .filter(r => r.dateEffective)
      .sort((a, b) => new Date(b.dateEffective).getTime() - new Date(a.dateEffective).getTime())
      .slice(0, 8);
  }, [wageData]);

  const chartData = useMemo(() => {
    const sorted = [...wageData.regions]
      .map(r => ({
        name: shortLabel(r.name),
        wage: getSectorRate(r, 'Non-Agriculture').current || 0
      }))
      .sort((a, b) => b.wage - a.wage)
      .slice(0, 10);

    return {
      labels: sorted.map(s => s.name),
      datasets: [
        {
          label: 'Daily Minimum Wage (₱)',
          data: sorted.map(s => s.wage),
          backgroundColor: [
            '#2563eb', '#4f46e5', '#7c3aed', '#0ea5e9', '#06b6d4',
            '#10b981', '#14b8a6', '#f59e0b', '#f97316', '#64748b'
          ],
          borderRadius: 6,
          borderSkipped: false as const
        }
      ]
    };
  }, [wageData]);

  const statCards = [
    { label: 'Regions Covered', value: wageData.metrics.totalRegions, sub: 'Administrative zones', color: 'text-gray-900', icon: MapPin },
    { label: 'Highest Wage', value: `₱${wageData.metrics.highestWage}`, sub: 'NCR Non-Agriculture', color: 'text-blue-700', icon: ArrowUpRight },
    { label: 'National Average', value: `₱${wageData.metrics.averageWage}`, sub: 'Non-Agriculture mean', color: 'text-indigo-700', icon: BarChart2 },
    { label: 'Updated This Year', value: wageData.metrics.updatedThisYear, sub: 'Active wage orders', color: 'text-emerald-700', icon: CheckCircle2 }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Overview</h2>
        <p className="text-sm text-gray-500 mt-0.5">
          Last updated {new Date(wageData.lastUpdated).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-gray-500">{card.label}</span>
              <card.icon className={`w-4 h-4 ${card.color} opacity-60`} />
            </div>
            <div className={`text-2xl font-bold ${card.color}`}>{card.value}</div>
            <div className="text-xs text-gray-400 mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
        <div className="lg:col-span-3 bg-white rounded-xl border border-gray-200 p-5 flex flex-col">
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Top 10 Regions by Minimum Wage</h3>
          <p className="text-xs text-gray-400 mb-4">Non-agriculture daily rate (₱)</p>
          <div className="flex-1 min-h-[300px] relative">
            <Bar
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: ctx => ` ₱${ctx.parsed.y?.toLocaleString()}/day`
                    }
                  }
                },
                scales: {
                  x: { grid: { display: false }, ticks: { font: { size: 10 }, maxRotation: 35 } },
                  y: {
                    beginAtZero: false,
                    min: 380,
                    grid: { color: '#f3f4f6' },
                    ticks: { callback: v => `₱${v}`, font: { size: 11 } }
                  }
                }
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Recent Wage Updates</h3>
              <p className="text-xs text-gray-400 mt-0.5">Sorted by effectivity date</p>
            </div>
            <button
              onClick={onNavigateWages}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
            >
              See all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="flex-1 divide-y divide-gray-50">
            {recentUpdatesList.map((r, i) => {
              const { current } = getSectorRate(r, 'Non-Agriculture');
              const isRecent = new Date(r.dateEffective) > new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
              return (
                <div
                  key={i}
                  onClick={() => onSelectRegion(r)}
                  className="flex items-center justify-between py-2.5 cursor-pointer group"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-medium text-gray-800 group-hover:text-blue-700 truncate transition">
                        {r.name.replace(/\s*\(.*?\)\s*/g, '').trim() || r.name}
                      </span>
                      {isRecent && (
                        <span className="flex-shrink-0 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                          NEW
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-400 mt-0.5 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {r.dateEffective}
                      <span className="mx-1 text-gray-200">·</span>
                      <span className="font-mono">{r.wageOrder}</span>
                    </div>
                  </div>
                  <div className="text-sm font-bold text-blue-700 flex-shrink-0 ml-2">₱{current ?? '—'}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
