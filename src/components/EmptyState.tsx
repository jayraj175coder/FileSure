import { FilterX, SearchX, Sparkles } from 'lucide-react';
import type { FilterState } from '../types/company';
import { SAMPLE_QUERIES } from '../utils/statusStyles';

interface EmptyStateProps {
  mode: 'hidden-by-filter' | 'true-zero';
  query: string;
  filters: FilterState;
  hiddenByFilterCount: number;
  onClearFilters: () => void;
  onClearQuery: () => void;
  onPickSample: (query: string) => void;
}

export function EmptyState({
  mode,
  query,
  filters,
  hiddenByFilterCount,
  onClearFilters,
  onClearQuery,
  onPickSample,
}: EmptyStateProps) {
  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;
  const hasFilters = Boolean(filters.state || filters.status);
  const truncatedQuery =
    trimmedQuery.length > 64 ? `${trimmedQuery.slice(0, 64)}…` : trimmedQuery;
  const activeLabels = [
    filters.state && `State: ${filters.state}`,
    filters.status && `Status: ${filters.status}`,
  ].filter(Boolean);

  if (mode === 'hidden-by-filter') {
    return (
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 px-6 py-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-indigo-200 bg-white text-indigo-600 shadow-xs">
          <FilterX className="h-6 w-6" aria-hidden="true" />
        </div>

        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          {hiddenByFilterCount}{' '}
          {hiddenByFilterCount === 1 ? 'company matches' : 'companies match'} your
          search in other states/statuses
        </h2>

        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 break-words">
          Your search for{' '}
          <span className="font-semibold text-slate-900">“{truncatedQuery}”</span>{' '}
          was hidden by your active filters ({activeLabels.join(' · ')}).
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            Clear filters
          </button>
          <button
            type="button"
            onClick={onClearQuery}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Clear search
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500">
        {hasQuery ? (
          <SearchX className="h-6 w-6" aria-hidden="true" />
        ) : (
          <FilterX className="h-6 w-6" aria-hidden="true" />
        )}
      </div>

      <h2 className="mt-4 text-lg font-semibold text-slate-900">
        {hasQuery ? 'No companies found' : 'No companies match these filters'}
      </h2>

      {hasQuery ? (
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 break-words">
          We couldn&apos;t find any company matching{' '}
          <span className="font-semibold text-slate-900">“{truncatedQuery}”</span>
          {hasFilters ? ` with ${activeLabels.join(' · ')}.` : '.'}
        </p>
      ) : (
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          No records match <span className="font-semibold text-slate-900">{activeLabels.join(' · ')}</span>.
          Try removing one filter or resetting all filters.
        </p>
      )}

      {hasQuery && (
        <ul className="mx-auto mt-5 max-w-sm space-y-1.5 text-left text-sm text-slate-600">
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" aria-hidden="true" />
            <span>Check the spelling or try a shorter keyword.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" aria-hidden="true" />
            <span>Drop legal suffixes like “Private Limited” or “Pvt. Ltd.”.</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" aria-hidden="true" />
            <span>Search by a partial or full CIN (e.g. U63241UP2023).</span>
          </li>
        </ul>
      )}

      <div className="mt-6 flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              Clear filters
            </button>
          )}
          {hasQuery && (
            <button
              type="button"
              onClick={onClearQuery}
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Reset search
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
            Try an example:
          </span>
          {SAMPLE_QUERIES.slice(0, 3).map((s) => (
            <button
              key={s.query}
              type="button"
              onClick={() => onPickSample(s.query)}
              className="inline-flex min-h-8 items-center rounded-full border border-slate-200 bg-slate-50 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
