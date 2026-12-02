import { Clock, ExternalLink, FileText, MapPin, X } from 'lucide-react';
import { Region } from '../types';
import { getEffectiveRate, isUnifiedSectorRegion } from '../utils/wageUtils';

interface RegionModalProps {
  region: Region;
  onClose: () => void;
}

export function RegionModal({ region, onClose }: RegionModalProps) {
  const unified = isUnifiedSectorRegion(region);

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-lg overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5 sm:p-6 border-b border-gray-100 flex items-start justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-lg font-mono mb-2">
              {region.wageOrder}
            </span>
            <h3 className="font-bold text-lg text-gray-900 leading-snug">{region.name}</h3>
            {region.dateEffective && (
              <p className="text-xs text-gray-400 mt-1 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Effective {region.dateEffective}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          <div className={`grid grid-cols-1 ${unified ? '' : 'sm:grid-cols-2'} gap-3`}>
            {(unified ? region.rates.slice(0, 1) : region.rates).map((rate, i) => {
              const { current, nextTranche } = getEffectiveRate(rate);
              const displayType = unified ? 'All Sectors / Industry' : rate.type;
              return (
                <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="text-xs font-medium text-gray-500 mb-1.5">{displayType}</div>
                  <div className="text-2xl font-bold text-gray-900">₱{current ?? '—'}</div>
                  {nextTranche && (
                    <div className="text-[11px] font-medium text-amber-700 mt-1">
                      Next: ₱{nextTranche.amount} on {nextTranche.effectiveDate}
                    </div>
                  )}
                  {rate.tranches.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200 space-y-1.5">
                      <div className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                        Tranche Schedule
                      </div>
                      {rate.tranches.map((tr, ti) => (
                        <div key={ti} className="flex items-center justify-between text-xs">
                          <span className="text-gray-500 flex items-center gap-1.5">
                            <span
                              className={`inline-block w-1.5 h-1.5 rounded-full ${
                                tr.status === 'upcoming' ? 'bg-amber-400' : 'bg-emerald-500'
                              }`}
                            />
                            T{tr.order} · {tr.effectiveDate}
                          </span>
                          <span className="font-semibold text-gray-800">
                            ₱{tr.amount}
                            {tr.status === 'upcoming' && (
                              <span className="ml-1 text-[10px] text-amber-600 font-normal">(Soon)</span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {region.notes && (
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                <MapPin className="w-3.5 h-3.5" /> Coverage Area
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{region.notes}</p>
            </div>
          )}

          {region.pdfUrl && (
            <a
              href={region.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3.5 bg-gray-50 hover:bg-blue-50 border border-gray-100 hover:border-blue-200 rounded-xl transition group"
            >
              <div className="flex items-center gap-2.5 text-sm text-gray-700 group-hover:text-blue-700">
                <FileText className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                Official NWPC Wage Order
              </div>
              <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
            </a>
          )}
        </div>

        <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3">
          <button
            onClick={onClose}
            className="w-full py-2.5 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-xl transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
