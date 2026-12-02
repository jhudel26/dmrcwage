import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, LogOut, RefreshCw, ShieldCheck, X } from 'lucide-react';
import { WageDataResponse } from '../types';
import { adminLogin, triggerNwpcSync } from '../api';
import { exportRegionsCSV, exportRegionsExcel, exportRegionsJSON, getSectorRate } from '../utils/wageUtils';

interface AdminViewProps {
  wageData: WageDataResponse | null;
  onDataRefreshed: () => Promise<void>;
}

export function AdminView({ wageData, onDataRefreshed }: AdminViewProps) {
  const [adminToken, setAdminToken] = useState<string | null>(localStorage.getItem('dmrc-admin-token'));
  const [adminUser, setAdminUser] = useState<string | null>(localStorage.getItem('dmrc-admin-user'));
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await adminLogin(loginUsername, loginPassword);
      if (res.success && res.token && res.user) {
        setAdminToken(res.token);
        setAdminUser(res.user.username);
        localStorage.setItem('dmrc-admin-token', res.token);
        localStorage.setItem('dmrc-admin-user', res.user.username);
        setLoginPassword('');
      } else {
        setLoginError(res.message || 'Invalid credentials.');
      }
    } catch (err: unknown) {
      setLoginError(err instanceof Error ? err.message : 'Login failed.');
    }
  };

  const handleLogout = () => {
    setAdminToken(null);
    setAdminUser(null);
    localStorage.removeItem('dmrc-admin-token');
    localStorage.removeItem('dmrc-admin-user');
  };

  const handleManualSync = async () => {
    if (!adminToken) return;
    setIsSyncing(true);
    setSyncMessage('Fetching latest wage orders from NWPC DOLE...');
    try {
      const res = await triggerNwpcSync(adminToken);
      if (res.success) {
        setSyncMessage(`Sync completed (${res.synced ?? 0} updated, ${res.skipped ?? 0} unchanged). Data refreshed.`);
        await onDataRefreshed();
      } else {
        setSyncMessage(`Sync failed: ${res.error || 'Unknown error'}`);
      }
    } catch (err: unknown) {
      setSyncMessage(`Error: ${err instanceof Error ? err.message : 'Sync failed'}`);
    } finally {
      setIsSyncing(false);
    }
  };

  if (!adminToken) {
    return (
      <div className="max-w-sm mx-auto pt-8">
        <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gray-900 rounded-xl mb-4">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Admin Access</h3>
            <p className="text-sm text-gray-400 mt-1">Restricted. Authorized personnel only.</p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-700 text-sm rounded-lg">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Username</label>
              <input
                type="text"
                value={loginUsername}
                onChange={e => setLoginUsername(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1.5">Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                autoComplete="current-password"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition"
            >
              Sign in
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Admin Panel</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            Signed in as <span className="font-medium text-gray-700">{adminUser}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            {isSyncing ? 'Syncing…' : 'Sync NWPC Now'}
          </button>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-600 hover:text-gray-900 text-sm font-medium rounded-lg transition"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {syncMessage && (
        <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-100 rounded-xl text-sm text-blue-800">
          <span>{syncMessage}</span>
          <button onClick={() => setSyncMessage('')} aria-label="Dismiss sync message">
            <X className="w-4 h-4 text-blue-400" />
          </button>
        </div>
      )}

      {wageData && (
        <>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Export Data</h4>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => exportRegionsExcel(wageData.regions)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition"
              >
                <FileSpreadsheet className="w-4 h-4" /> Excel (.xlsx)
              </button>
              <button
                onClick={() => exportRegionsCSV(wageData.regions)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-medium rounded-lg transition"
              >
                <FileText className="w-4 h-4" /> CSV
              </button>
              <button
                onClick={() => exportRegionsJSON(wageData.regions)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-medium rounded-lg transition"
              >
                <Download className="w-4 h-4" /> JSON
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-gray-900">Regional Records</h4>
              <span className="text-xs text-gray-400">
                Last sync: {new Date(wageData.lastUpdated).toLocaleString()}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    <th className="text-left py-3 px-5">Region</th>
                    <th className="text-left py-3 px-3">Wage Order</th>
                    <th className="text-left py-3 px-3">Effective</th>
                    <th className="text-right py-3 px-3">Non-Agri</th>
                    <th className="text-right py-3 px-5">Agriculture</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {wageData.regions.map(reg => {
                    const na = getSectorRate(reg, 'Non-Agriculture');
                    const ag = getSectorRate(reg, 'Agriculture');
                    return (
                      <tr key={reg.id} className="hover:bg-gray-50 transition">
                        <td className="py-3 px-5 font-medium text-gray-900">{reg.name}</td>
                        <td className="py-3 px-3 font-mono text-xs text-blue-600">{reg.wageOrder}</td>
                        <td className="py-3 px-3 text-xs text-gray-400">{reg.dateEffective || '—'}</td>
                        <td className="py-3 px-3 text-right font-semibold text-gray-900">₱{na.current ?? '—'}</td>
                        <td className="py-3 px-5 text-right font-semibold text-gray-700">₱{ag.current ?? '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
