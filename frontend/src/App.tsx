import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import {
  AlertCircle,
  BarChart2,
  Building2,
  CheckCircle2,
  Clock,
  Layers,
  Megaphone,
  RefreshCw,
  Scale,
  TrendingUp,
  X
} from 'lucide-react';
import {
  RateMovementsResponse,
  RecentUpdateItem,
  Region,
  WageDataResponse
} from './types';
import { checkUpdates, fetchRateMovements, fetchWageData } from './api';
import { RegionModal } from './components/RegionModal';
import { DashboardView } from './components/DashboardView';
import { WagesView } from './components/WagesView';
import { CompareView } from './components/CompareView';
import { MovementsView } from './components/MovementsView';
import { AdminView } from './components/AdminView';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

type AppView = 'dashboard' | 'wages' | 'compare' | 'movements' | 'admin';

const isAdminRoute = () => window.location.hash === '#/admin';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadStep, setLoadStep] = useState(0);
  const [loadProgress, setLoadProgress] = useState(10);

  const [wageData, setWageData] = useState<WageDataResponse | null>(null);
  const [movementsData, setMovementsData] = useState<RateMovementsResponse | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(
    isAdminRoute() ? 'admin' : 'dashboard'
  );

  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateDetails, setUpdateDetails] = useState<RecentUpdateItem[]>([]);
  const [updateCheckTimestamp, setUpdateCheckTimestamp] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#/admin') setCurrentView('admin');
      else if (currentView === 'admin') setCurrentView('dashboard');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [currentView]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedRegion(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const refreshData = useCallback(async () => {
    const [data, movements] = await Promise.all([fetchWageData(), fetchRateMovements()]);
    setWageData(data);
    setMovementsData(movements);
  }, []);

  const loadInitialData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setLoadStep(1);
    setLoadProgress(25);
    try {
      const data = await fetchWageData();
      setWageData(data);
      setLoadStep(2);
      setLoadProgress(60);

      const movements = await fetchRateMovements();
      setMovementsData(movements);
      setLoadStep(3);
      setLoadProgress(85);

      try {
        const updateCheck = await checkUpdates();
        const lastSeen = localStorage.getItem('lastSeenRateUpdate');
        if (updateCheck.has_changes && updateCheck.last_updated && updateCheck.last_updated !== lastSeen) {
          setUpdateDetails(updateCheck.recent_changes || []);
          setUpdateCheckTimestamp(updateCheck.last_updated);
          setShowUpdateModal(true);
        }
      } catch {
        // Non-fatal if update check fails
      }

      setLoadStep(4);
      setLoadProgress(100);
      setTimeout(() => setLoading(false), 300);
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Unable to connect to the wage database.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const acknowledgeUpdates = () => {
    const timestampToSave = updateCheckTimestamp || wageData?.lastUpdated;
    if (timestampToSave) localStorage.setItem('lastSeenRateUpdate', timestampToSave);
    setShowUpdateModal(false);
  };

  const navigate = (view: AppView) => {
    setCurrentView(view);
    if (view === 'admin') window.location.hash = '#/admin';
    else if (window.location.hash) window.location.hash = '';
  };

  const latestEffectiveRegion = useMemo(() => {
    if (!wageData?.regions.length) return null;
    const withDate = wageData.regions.filter(r => r.dateEffective);
    if (!withDate.length) return null;
    return [...withDate].sort(
      (a, b) => new Date(b.dateEffective).getTime() - new Date(a.dateEffective).getTime()
    )[0];
  }, [wageData]);

  if (loading) {
    const steps = ['Connecting to database', 'Loading wage orders', 'Verifying tranche data', 'Preparing dashboard'];
    return (
      <div className="fixed inset-0 bg-gray-950 flex flex-col items-center justify-center text-white z-50 p-6">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 shadow-xl shadow-blue-900/50 mb-4">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-white">DMRC Wage Monitoring</h1>
          <p className="text-xs text-gray-400 mt-1">Philippine Regional Minimum Wage System</p>
        </div>

        <div className="w-full max-w-xs mb-6">
          <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-1 bg-blue-500 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${loadProgress}%` }}
            />
          </div>
        </div>

        <div className="space-y-2.5 w-full max-w-xs">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-3">
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                  loadStep > i ? 'bg-blue-600' : loadStep === i ? 'bg-blue-600/40 animate-pulse' : 'bg-gray-800'
                }`}
              >
                {loadStep > i && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
              </div>
              <span
                className={`text-sm transition-colors ${
                  loadStep > i ? 'text-gray-300' : loadStep === i ? 'text-white' : 'text-gray-600'
                }`}
              >
                {s}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (loadError && !wageData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white border border-gray-200 rounded-2xl p-8 max-w-sm w-full text-center shadow-sm">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-red-50 text-red-600 mb-4">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-gray-900">Unable to load wage data</h2>
          <p className="text-sm text-gray-500 mt-1 mb-5">{loadError}</p>
          <button
            onClick={loadInitialData}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition"
          >
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
        </div>
      </div>
    );
  }

  const navLinks = [
    { view: 'dashboard', label: 'Dashboard', icon: BarChart2 },
    { view: 'wages', label: 'Wage Rates', icon: Layers },
    { view: 'compare', label: 'Compare', icon: Scale },
    { view: 'movements', label: 'Movements', icon: TrendingUp }
  ] as const;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-800">
      {showUpdateModal && (
        <div className="fixed top-16 right-4 z-50 w-80 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-blue-600 text-white">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <TrendingUp className="w-4 h-4" />
              Wage Rate Updates
            </div>
            <button onClick={acknowledgeUpdates} aria-label="Dismiss updates" className="text-blue-200 hover:text-white p-0.5">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="max-h-56 overflow-y-auto divide-y divide-gray-50">
            {updateDetails.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between px-4 py-2.5">
                <div className="min-w-0 pr-2">
                  <div className="text-xs font-medium text-gray-900 truncate">{item.region_name}</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">
                    {item.wage_order} · Eff. {item.effective_date}
                  </div>
                </div>
                {item.amount && <div className="text-sm font-bold text-blue-600 flex-shrink-0">₱{item.amount}</div>}
              </div>
            ))}
          </div>
          <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-100">
            <button
              onClick={acknowledgeUpdates}
              className="w-full py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 transition"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {selectedRegion && <RegionModal region={selectedRegion} onClose={() => setSelectedRegion(null)} />}

      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-2.5 flex-shrink-0 text-left focus:outline-none"
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block">
              <span className="text-sm font-bold text-gray-900">DMRC Wage Monitor</span>
              <span className="ml-2 text-xs text-gray-400 hidden md:inline">Philippine Minimum Wage Rates</span>
            </div>
          </button>

          <nav className="flex items-center gap-0.5">
            {navLinks.map(({ view, label, icon: Icon }) => (
              <button
                key={view}
                onClick={() => navigate(view)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-1.5 ${
                  currentView === view
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="hidden lg:flex items-center gap-2 text-xs text-gray-500 font-mono bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-lg">
              <Clock className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <span>
                {now.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })}{' '}
                <span className="text-gray-700 font-semibold">
                  {now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {!bannerDismissed && currentView !== 'admin' && latestEffectiveRegion && (
          <div className="flex items-center gap-3 px-4 py-3 bg-cyan-50 border border-cyan-200/80 rounded-xl text-xs sm:text-sm text-cyan-950">
            <Megaphone className="w-4 h-4 text-cyan-600 flex-shrink-0" />
            <button onClick={() => setSelectedRegion(latestEffectiveRegion)} className="flex-1 text-left hover:underline">
              <span className="font-semibold">Recent Wage Update: </span>
              <span>
                {latestEffectiveRegion.name} — Wage Order {latestEffectiveRegion.wageOrder} effective{' '}
                {latestEffectiveRegion.dateEffective}
              </span>
            </button>
            <button
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="text-cyan-500 hover:text-cyan-800 flex-shrink-0 p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {currentView === 'dashboard' && wageData && (
          <DashboardView
            wageData={wageData}
            onSelectRegion={setSelectedRegion}
            onNavigateWages={() => navigate('wages')}
          />
        )}

        {currentView === 'wages' && wageData && (
          <WagesView regions={wageData.regions} onSelectRegion={setSelectedRegion} />
        )}

        {currentView === 'compare' && wageData && <CompareView regions={wageData.regions} />}

        {currentView === 'movements' && movementsData && <MovementsView movementsData={movementsData} />}

        {currentView === 'admin' && <AdminView wageData={wageData} onDataRefreshed={refreshData} />}
      </main>

      <footer className="border-t border-gray-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <Building2 className="w-3.5 h-3.5" />
            <span>DMRC Regional Minimum Wage Monitoring · Data from NWPC DOLE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span>Developed by</span>
            <a
              href="https://jhudel.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 hover:text-blue-700 transition"
            >
              Jhudel
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
