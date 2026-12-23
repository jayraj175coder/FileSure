import { Building2, MapPin } from 'lucide-react';
import { getStatusStyle } from '../utils/statusStyles';

interface StatusDistributionBarProps {
  statuses: string[];
  counts: Record<string, number>;
  total: number;
  renamedCount: number;
  stateCount: number;
  activeStatus: string;
  onSelectStatus: (status: string) => void;
}

export function StatusDistributionBar({
  statuses,
  counts,
  total,
  renamedCount,
  stateCount,
  activeStatus,
  onSelectStatus,
}: StatusDistributionBarProps) {
  if (total === 0) return null;

  return (
    <div className="mx-auto mt-7 w-full max-w-4xl rounded-2xl border border-white/90 bg-white/92 px-4 py-3.5 shadow-lg shadow-indigo-950/6 ring-1 ring-slate-200/75 backdrop-blur-sm sm:px-6 sm:py-4 dark:border-slate-700/80 dark:bg-slate-900/90 dark:ring-slate-700/60">
      <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:gap-6">
        {/* Left: Proportional bar + interactive legend */}
        <div className="min-w-0 flex-1">
          <div
            role="group"
            aria-label="Dataset status distribution"
            className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 shadow-inner dark:bg-slate-800"
          >
            {statuses.map((status) => {
              const count = counts[status] ?? 0;
              if (count === 0) return null;
              const pct = (count / total) * 100;
              const style = getStatusStyle(status);
              const isSelected = activeStatus === status;
              const isDimmed = Boolean(activeStatus && !isSelected);

              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onSelectStatus(isSelected ? '' : status)}
                  aria-pressed={isSelected}
                  aria-label={`Filter by ${status}: ${count} companies (${Math.round(pct)}%)`}
                  title={`${status}: ${count} (${pct.toFixed(1)}%) — click to filter`}
                  style={{ width: `${pct}%` }}
                  className={`h-full transition-all first:rounded-l-full last:rounded-r-full focus-visible:z-10 ${style.dot} ${
                    isDimmed ? 'opacity-30 hover:opacity-75' : 'opacity-95 hover:opacity-100'
                  } ${isSelected ? 'ring-2 ring-inset ring-white dark:ring-slate-900' : ''}`}
                />
              );
            })}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-slate-600 lg:justify-between dark:text-slate-300">
            {statuses.map((status) => {
              const count = counts[status] ?? 0;
              const style = getStatusStyle(status);
              const isSelected = activeStatus === status;

              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onSelectStatus(isSelected ? '' : status)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 transition-colors ${
                    isSelected
                      ? 'bg-violet-100 font-semibold text-violet-900 dark:bg-violet-900/50 dark:text-violet-200'
                      : 'hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${style.dot}`} aria-hidden="true" />
                  <span className="tabular-nums">
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      {count}
                    </strong>{' '}
                    {status}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <div
          className="hidden h-10 w-px shrink-0 bg-slate-200 lg:block dark:bg-slate-700"
          aria-hidden="true"
        />

        {/* Right: Renamed & States stats */}
        <div className="flex items-center justify-center gap-5 border-t border-slate-100 pt-2.5 text-xs text-slate-700 lg:shrink-0 lg:border-t-0 lg:pt-0 dark:border-slate-800 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="tabular-nums">
              <strong className="font-semibold text-slate-900 dark:text-white">
                {renamedCount}
              </strong>{' '}
              renamed
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="tabular-nums">
              <strong className="font-semibold text-slate-900 dark:text-white">
                {stateCount}
              </strong>{' '}
              states
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
