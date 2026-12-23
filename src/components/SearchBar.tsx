import { useId, type FormEvent, type RefObject } from 'react';
import { ArrowRight, Clock, Search, X } from 'lucide-react';
import { SAMPLE_QUERIES } from '../utils/statusStyles';

interface SearchBarProps {
  query: string;
  recentSearches: string[];
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onClearRecent: () => void;
  inputRef: RefObject<HTMLInputElement | null>;
  isTruncatedForFuzzy: boolean;
}

export function SearchBar({
  query,
  recentSearches,
  onChange,
  onSubmit,
  onClear,
  onClearRecent,
  inputRef,
  isTruncatedForFuzzy,
}: SearchBarProps) {
  const inputId = useId();
  const hintId = useId();
  const isLongQuery = query.length > 100;

  // Avoid duplicating the 3 SearchScenarios queries on the empty initial view
  const displayedChips = query.trim()
    ? SAMPLE_QUERIES
    : SAMPLE_QUERIES.filter(
        (s) =>
          s.query !== 'Bluepek Infra' &&
          s.query !== 'Everline Foods' &&
          s.query !== 'Manthan Logistics'
      );

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="mx-auto w-full max-w-3xl min-w-0">
      <form onSubmit={handleFormSubmit} role="search" className="relative flex items-center">
        <label htmlFor={inputId} className="visually-hidden">
          Search companies by legal name, former name, or CIN
        </label>

        <Search
          className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400 transition-colors sm:left-5 dark:text-slate-500"
          aria-hidden="true"
        />

        <input
          ref={inputRef}
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search company name, old name, typo, or CIN…"
          autoComplete="off"
          spellCheck={false}
          aria-describedby={hintId}
          className="h-14 w-full min-w-0 rounded-full border border-white/90 bg-white/95 pl-12 pr-28 text-sm text-slate-900 shadow-xl shadow-indigo-950/8 ring-1 ring-slate-200/80 transition-all placeholder:text-slate-400 hover:ring-violet-300 focus:outline-none focus:ring-2 focus:ring-violet-500 sm:h-15 sm:pl-13 sm:pr-44 sm:text-base dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100 dark:ring-slate-700 dark:placeholder:text-slate-500 dark:focus:ring-violet-500 [&::-webkit-search-cancel-button]:hidden"
        />

        <div className="absolute right-1.5 flex items-center gap-1.5 sm:right-2 sm:gap-2">
          {query ? (
            <button
              type="button"
              onClick={() => {
                onClear();
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <kbd
              title="Press / to focus search"
              className="hidden h-7 min-w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2 font-mono text-xs font-medium text-slate-500 sm:inline-flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
            >
              /
            </kbd>
          )}

          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow-md shadow-violet-600/25 transition-all hover:from-violet-700 hover:to-indigo-700 hover:shadow-lg sm:px-5"
          >
            <span>Search</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </form>

      {/* Hints, long-query guard, sample chips & recent searches */}
      <div id={hintId} className="mt-4 min-w-0">
        {isLongQuery && (
          <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-left text-xs text-amber-900 break-words dark:border-amber-700/50 dark:bg-amber-950/50 dark:text-amber-200">
            Long query detected ({query.length} characters). Showing{' '}
            <span className="font-mono font-medium">{query.slice(0, 60)}…</span>{' '}
            {isTruncatedForFuzzy
              ? '— fuzzy matching checks the first 32 characters to stay instant.'
              : '— full text is preserved for exact matching.'}
          </p>
        )}

        {/* Clickable sample query chips */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Try:
          </span>
          {displayedChips.map((sample) => {
            const isActive = query.trim().toLowerCase() === sample.query.toLowerCase();
            return (
              <button
                key={sample.query}
                type="button"
                onClick={() => onChange(sample.query)}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium transition-all ${
                  isActive
                    ? 'border-violet-700 bg-violet-700 text-white shadow-sm'
                    : 'border-violet-200/80 bg-white/90 text-slate-700 shadow-2xs hover:border-violet-400 hover:bg-violet-50 hover:text-violet-800 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-violet-500 dark:hover:bg-violet-950/50'
                }`}
              >
                <span>{sample.label}</span>
                <span
                  className={`text-[11px] ${
                    isActive
                      ? 'text-violet-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  · {sample.hint}
                </span>
              </button>
            );
          })}
        </div>

        {/* Recent searches (persisted locally) */}
        {!query && recentSearches.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <Clock className="h-3 w-3" aria-hidden="true" />
              Recent:
            </span>
            {recentSearches.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onChange(term)}
                className="inline-flex min-h-7 max-w-[14rem] items-center truncate rounded-full border border-dashed border-slate-300 bg-white/75 px-2.5 text-[11px] font-medium text-slate-600 transition-colors hover:border-violet-400 hover:bg-violet-50 hover:text-violet-800 dark:border-slate-600 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-violet-500"
              >
                {term}
              </button>
            ))}
            <button
              type="button"
              onClick={onClearRecent}
              className="text-[11px] font-medium text-slate-600 underline underline-offset-2 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              Clear
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
