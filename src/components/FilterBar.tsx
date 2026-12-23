import { useId } from 'react';
import { Download, LayoutList, RotateCcw, Table2, X, Zap } from 'lucide-react';
import type { FilterState } from '../types/company';
import { getStatusStyle } from '../utils/statusStyles';

export type SortOption = 'relevance' | 'name-asc' | 'year-desc' | 'year-asc' | 'capital-desc';
export type ViewMode = 'cards' | 'table';

interface FilterBarProps {
  filters: FilterState;
  sortBy: SortOption;
  viewMode: ViewMode;
  states: string[];
  statuses: string[];
  statusCounts: Record<string, number>;
  allStatusCount: number;
  shownCount: number;
  totalCount: number;
  durationMs: number;
  hasQuery: boolean;
  onStateChange: (state: string) => void;
  onStatusChange: (status: string) => void;
  onSortChange: (sort: SortOption) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onExportCsv: () => void;
  onResetFilters: () => void;
}

export function FilterBar({
  filters,
  sortBy,
  viewMode,
  states,
  statuses,
  statusCounts,
  allStatusCount,
  shownCount,
  totalCount,
  durationMs,
  hasQuery,
  onStateChange,
  onStatusChange,
  onSortChange,
  onViewModeChange,
  onExportCsv,
  onResetFilters,
}: FilterBarProps) {
  const stateId = useId();
  const sortId = useId();
  const hasActiveFilters = Boolean(filters.state || filters.status);

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs sm:p-4 dark:border-slate-800 dark:bg-slate-900">
      {/* Row 1: State dropdown, Sort dropdown, View toggle, Count & Latency */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
          {/* State Filter */}
          <div className="flex min-w-0 items-center gap-2">
            <label
              htmlFor={stateId}
              className="w-11 shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:w-auto"
            >
              State
            </label>
            <select
              id={stateId}
              value={filters.state}
              onChange={(e) => onStateChange(e.target.value)}
              className="min-h-10 w-full min-w-0 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 focus:border-indigo-600 focus:bg-white sm:w-48 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-900"
            >
              <option value="">All states ({states.length})</option>
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Select */}
          <div className="flex min-w-0 items-center gap-2">
            <label
              htmlFor={sortId}
              className="w-11 shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:w-auto"
            >
              Sort
            </label>
            <select
              id={sortId}
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="min-h-10 w-full min-w-0 rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:border-slate-400 focus:border-indigo-600 focus:bg-white sm:w-44 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-900"
            >
              {hasQuery && <option value="relevance">Best match</option>}
              <option value="name-asc">Name (A–Z)</option>
              <option value="year-desc">Newest first</option>
              <option value="year-asc">Oldest first</option>
              <option value="capital-desc">Highest capital</option>
            </select>
          </div>

          {/* Cards / Compare Table Toggle */}
          <div
            role="group"
            aria-label="Results view mode"
            className="inline-flex w-fit items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'cards'}
              onClick={() => onViewModeChange('cards')}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-xs font-semibold transition-all ${
                viewMode === 'cards'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'table'}
              onClick={() => onViewModeChange('table')}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-[10px] px-2.5 text-xs font-semibold transition-all ${
                viewMode === 'table'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Compare</span>
            </button>
          </div>
        </div>

        {/* Polite live region for exact result count, latency & CSV export */}
        <div
          aria-live="polite"
          aria-atomic="true"
          className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-2.5 text-sm text-slate-600 lg:justify-end lg:border-t-0 lg:pt-0"
        >
          <div className="flex items-center gap-2">
            <p className="tabular-nums">
              <span className="font-semibold text-slate-900 dark:text-white">{shownCount}</span> of{' '}
              <span className="font-semibold text-slate-900 dark:text-white">{totalCount}</span> companies
            </p>

            {hasQuery && (
              <span
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-slate-600 tabular-nums"
                title="Client-side search latency"
              >
                <Zap className="h-3 w-3 text-indigo-600" aria-hidden="true" />
                {durationMs < 0.1 ? '<0.1' : durationMs.toFixed(1)} ms
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            disabled={shownCount === 0}
            aria-label={`Export ${shownCount} matching companies as CSV`}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Row 2: One-click Status pills (single-line horizontal scroll on 375px mobile) */}
      <div
        role="group"
        aria-label="Filter by company status"
        className="flex flex-nowrap items-center gap-2 overflow-x-auto border-t border-slate-100 pt-3 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
      >
        <span className="mr-0.5 shrink-0 text-xs font-semibold uppercase tracking-wide text-slate-500">
          Status
        </span>

        <button
          type="button"
          aria-pressed={!filters.status}
          onClick={() => onStatusChange('')}
          className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-all sm:min-h-9 ${
            !filters.status
              ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
          }`}
        >
          <span>All</span>
          <span
            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
              !filters.status ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
            }`}
          >
            {allStatusCount}
          </span>
        </button>

        {statuses.map((st) => {
          const isSelected = filters.status === st;
          const style = getStatusStyle(st);
          const count = statusCounts[st] ?? 0;

          return (
            <button
              key={st}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onStatusChange(isSelected ? '' : st)}
              className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all sm:min-h-9 ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                  : count === 0 && hasQuery
                  ? 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 hover:text-slate-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : style.dot}`}
                aria-hidden="true"
              />
              <span>{st}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : count === 0 && hasQuery
                    ? 'bg-slate-100 text-slate-500'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Row 3: Dismissible Active Filter Chips */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
          <span className="text-[11px] font-medium text-slate-500">Active filters:</span>

          {filters.state && (
            <button
              type="button"
              onClick={() => onStateChange('')}
              className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 text-[11px] font-semibold text-indigo-800 transition-colors hover:bg-indigo-100"
            >
              <span>State: {filters.state}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}

          {filters.status && (
            <button
              type="button"
              onClick={() => onStatusChange('')}
              className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 text-[11px] font-semibold text-indigo-800 transition-colors hover:bg-indigo-100"
            >
              <span>Status: {filters.status}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            onClick={onResetFilters}
            className="ml-auto inline-flex min-h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-indigo-700 transition-colors hover:bg-indigo-50"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        </div>
      )}
    </div>
  );
}
