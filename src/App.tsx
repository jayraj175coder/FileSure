import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  Building2,
  CheckCircle2,
  Database,
  GitCompare,
  History,
  Moon,
  ShieldCheck,
  SpellCheck,
  Sun,
  Table2,
  Zap,
} from 'lucide-react';
import { loadCompanies } from './data/loadCompanies';
import { createSearchEngine } from './search/searchEngine';
import type {
  CompanyRecord,
  FilterState,
  LoadedDataset,
  SearchResultItem,
} from './types/company';
import { SearchBar } from './components/SearchBar';
import { SearchScenarios } from './components/SearchScenarios';
import { FilterBar, type SortOption, type ViewMode } from './components/FilterBar';
import { CompanyCard } from './components/CompanyCard';
import { CompanyCompareTable } from './components/CompanyCompareTable';
import { Pagination } from './components/Pagination';
import { EmptyState } from './components/EmptyState';
import { CompanyDetailDrawer } from './components/CompanyDetailDrawer';
import { StatusDistributionBar } from './components/StatusDistributionBar';
import { HeroDecorations } from './components/HeroDecorations';
import { downloadCompaniesCsv } from './utils/export';

const DARK_MODE_KEY = 'filesure_theme';

function readInitialDarkMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem(DARK_MODE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Ignore storage errors
  }
  return false;
}

const RECENT_STORAGE_KEY = 'filesure_recent_searches';
const MAX_RECENT = 4;
const VALID_PAGE_SIZES = new Set([12, 24, 48]);
const VALID_SORTS = new Set<SortOption>([
  'relevance',
  'name-asc',
  'year-desc',
  'year-asc',
  'capital-desc',
]);

function readInitialUrlState() {
  if (typeof window === 'undefined') {
    return {
      query: '',
      filters: { state: '', status: '' } as FilterState,
      page: 1,
      pageSize: 12,
      sort: 'relevance' as SortOption,
      view: 'cards' as ViewMode,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const rawPage = Number(params.get('page'));
  const rawSize = Number(params.get('size'));
  const rawSort = params.get('sort') as SortOption | null;
  const rawView = params.get('view');

  return {
    query: params.get('q') ?? '',
    filters: {
      state: params.get('state') ?? '',
      status: params.get('status') ?? '',
    },
    page: Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1,
    pageSize: VALID_PAGE_SIZES.has(rawSize) ? rawSize : 12,
    sort: rawSort && VALID_SORTS.has(rawSort) ? rawSort : 'relevance',
    view: rawView === 'table' ? ('table' as ViewMode) : ('cards' as ViewMode),
  };
}

function readRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string').slice(0, MAX_RECENT)
      : [];
  } catch {
    return [];
  }
}

function parseCapitalValue(raw: string): number {
  const num = Number(raw.replace(/[^\d.]/g, ''));
  return Number.isFinite(num) ? num : 0;
}

export default function App() {
  const initialUrl = useMemo(() => readInitialUrlState(), []);

  const [dataset, setDataset] = useState<LoadedDataset | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [query, setQuery] = useState(initialUrl.query);
  const [filters, setFilters] = useState<FilterState>(initialUrl.filters);
  const [sortBy, setSortBy] = useState<SortOption>(
    initialUrl.query ? initialUrl.sort : initialUrl.sort === 'relevance' ? 'name-asc' : initialUrl.sort
  );
  const [viewMode, setViewMode] = useState<ViewMode>(initialUrl.view);
  const [currentPage, setCurrentPage] = useState(initialUrl.page);
  const [pageSize, setPageSize] = useState(initialUrl.pageSize);
  const [selectedItem, setSelectedItem] = useState<SearchResultItem | null>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readRecentSearches()
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => readInitialDarkMode());

  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultsTopRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const hasHydratedRef = useRef(false);

  // Apply dark mode class on <html> and persist preference
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(DARK_MODE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  // Load and parse public/companies.csv once on mount
  useEffect(() => {
    let active = true;
    loadCompanies()
      .then((loaded) => {
        if (!active) return;
        setDataset(loaded);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        const message =
          err instanceof Error ? err.message : 'Unable to load company dataset.';
        setLoadError(message);
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Switch between Best Match (when searching) and A–Z (when browsing) smoothly
  const handleQueryChange = (nextQuery: string) => {
    const hadQuery = query.trim().length > 0;
    const willHaveQuery = nextQuery.trim().length > 0;
    setQuery(nextQuery);
    setCurrentPage(1);

    if (!hadQuery && willHaveQuery) {
      setSortBy('relevance');
    } else if (hadQuery && !willHaveQuery && sortBy === 'relevance') {
      setSortBy('name-asc');
    }
  };

  // Sync URL query params so searches, filters, sort, view, and page are shareable
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (filters.state) params.set('state', filters.state);
    if (filters.status) params.set('status', filters.status);
    if (sortBy !== (query.trim() ? 'relevance' : 'name-asc')) params.set('sort', sortBy);
    if (viewMode !== 'cards') params.set('view', viewMode);
    if (currentPage > 1) params.set('page', String(currentPage));
    if (pageSize !== 12) params.set('size', String(pageSize));
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [query, filters, sortBy, viewMode, currentPage, pageSize]);

  // Save meaningful searches into recent list after user pauses typing
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3 || trimmed.length > 60) return;

    const timer = window.setTimeout(() => {
      setRecentSearches((prev) => {
        const next = [
          trimmed,
          ...prev.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
        ].slice(0, MAX_RECENT);
        try {
          window.localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota / privacy-mode failures
        }
        return next;
      });
    }, 900);

    return () => window.clearTimeout(timer);
  }, [query]);

  // Show back-to-top floating button when scrolled down
  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 560);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Overall dataset status counts for the interactive hero distribution bar
  const datasetStatusCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (!dataset) return counts;
    for (const c of dataset.companies) {
      counts[c.status] = (counts[c.status] ?? 0) + 1;
    }
    return counts;
  }, [dataset]);
  const searchEngine = useMemo(() => {
    if (!dataset) return null;
    return createSearchEngine(dataset.companies);
  }, [dataset]);

  // Full ranked search outcome for active query + filters
  const outcome = useMemo(() => {
    if (!searchEngine) {
      return {
        results: [],
        totalCount: 0,
        unfilteredMatchCount: 0,
        hiddenByFilterCount: 0,
        durationMs: 0,
        hasActiveFilters: false,
        isQueryTruncatedForFuzzy: false,
      };
    }
    return searchEngine.search(query, filters);
  }, [searchEngine, query, filters]);

  // Sort results cleanly without modifying core searchEngine ranking
  const sortedResults = useMemo(() => {
    const items = outcome.results;
    if (sortBy === 'relevance') return items;

    const copy = items.slice();
    switch (sortBy) {
      case 'name-asc':
        copy.sort((a, b) => a.company.name.localeCompare(b.company.name));
        break;
      case 'year-desc':
        copy.sort(
          (a, b) =>
            (Number(b.company.incorporationYear) || 0) -
            (Number(a.company.incorporationYear) || 0)
        );
        break;
      case 'year-asc':
        copy.sort(
          (a, b) =>
            (Number(a.company.incorporationYear) || 9999) -
            (Number(b.company.incorporationYear) || 9999)
        );
        break;
      case 'capital-desc':
        copy.sort(
          (a, b) =>
            parseCapitalValue(b.company.paidUpCapital) -
            parseCapitalValue(a.company.paidUpCapital)
        );
        break;
    }
    return copy;
  }, [outcome.results, sortBy]);

  // Compute live status pill counts reflecting current query + selected State
  const statusBreakdown = useMemo(() => {
    if (!searchEngine) {
      return { counts: {} as Record<string, number>, allCount: 0 };
    }
    const stateOnly = searchEngine.search(query, { state: filters.state, status: '' });
    const counts: Record<string, number> = {};
    for (const item of stateOnly.results) {
      const st = item.company.status;
      counts[st] = (counts[st] ?? 0) + 1;
    }
    return { counts, allCount: stateOnly.results.length };
  }, [searchEngine, query, filters.state]);

  // Clamp page number if filtered result count shrinks
  const totalPages = Math.max(1, Math.ceil(sortedResults.length / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const pagedResults = sortedResults.slice(pageStart, pageStart + pageSize);

  useEffect(() => {
    if (currentPage > totalPages && hasHydratedRef.current) {
      setCurrentPage(totalPages);
    }
    hasHydratedRef.current = true;
  }, [currentPage, totalPages]);

  // Global keyboard shortcuts: `/` to focus search, `Esc` to clear query
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (selectedItem) return;

      const target = e.target as HTMLElement | null;
      const isEditingField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !isEditingField) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape' && query) {
        e.preventDefault();
        handleQueryChange('');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Cleanup toast timeout
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const scrollToResultsTop = () => {
    resultsTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    scrollToResultsTop();
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
    scrollToResultsTop();
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2200);
  };

  const showCopyToast = (cin: string) => showToast(`Copied CIN ${cin}`);

  const handleExportCsv = () => {
    if (!dataset || sortedResults.length === 0) return;
    const filename = query.trim()
      ? `filesure-${query.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32)}.csv`
      : 'filesure-filtered-companies.csv';
    downloadCompaniesCsv(
      sortedResults.map((r) => r.company),
      dataset.headers,
      filename
    );
    showToast(`Exported ${sortedResults.length} rows to CSV`);
  };

  const handleResetFilters = () => {
    setFilters({ state: '', status: '' });
    setCurrentPage(1);
  };

  const handlePickSample = (sampleQuery: string) => {
    handleQueryChange(sampleQuery);
    searchInputRef.current?.focus();
  };

  const handleClearRecent = () => {
    setRecentSearches([]);
    try {
      window.localStorage.removeItem(RECENT_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const hasQuery = query.trim().length > 0;

  // Contextual insight banners for our 3 hero scenarios
  const fuzzyHitCount = hasQuery
    ? outcome.results.filter((r) => r.tier === 3).length
    : 0;
  const onlyFuzzyHits =
    hasQuery && outcome.results.length > 0 && fuzzyHitCount === outcome.results.length;
  const oldNameHitCount = hasQuery
    ? outcome.results.filter((r) => r.matchedOldName).length
    : 0;
  const sharedNameInResults = useMemo(() => {
    if (!hasQuery || outcome.results.length < 2) return false;
    const seen = new Set<string>();
    for (const r of outcome.results) {
      if (r.company.nameStripped && seen.has(r.company.nameStripped)) return true;
      seen.add(r.company.nameStripped);
    }
    return false;
  }, [hasQuery, outcome.results]);

  const isHiddenByFilter =
    hasQuery && outcome.results.length === 0 && outcome.hiddenByFilterCount > 0;
  const isTrueZero =
    (hasQuery || outcome.hasActiveFilters) &&
    outcome.results.length === 0 &&
    outcome.hiddenByFilterCount === 0;

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      {/* Atmospheric Hero + Floating Glass Navigation Bar */}
      <div className="hero-surface relative border-b border-violet-100/80 dark:border-slate-800">
        <HeroDecorations />

        {/* Floating Glassmorphic Pill Header */}
        <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6 sm:pt-4">
          <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 rounded-2xl border border-white/90 bg-white/85 px-3 shadow-lg shadow-indigo-950/6 ring-1 ring-slate-200/70 backdrop-blur-md sm:h-15 sm:px-4 dark:border-slate-700/80 dark:bg-slate-900/85 dark:ring-slate-700/60">
            <div className="flex min-w-0 items-center gap-3 sm:gap-5">
              <button
                type="button"
                onClick={() => {
                  handleQueryChange('');
                  handleResetFilters();
                  setViewMode('cards');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 rounded-xl text-left focus-visible:outline-offset-4"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm shadow-violet-600/30">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                  File<span className="text-violet-700 dark:text-violet-400">Sure</span>
                </span>
              </button>

              {/* Active tab pill matching reference mockup */}
              <div className="hidden h-14 items-center sm:flex sm:h-15">
                <span className="relative inline-flex h-full items-center gap-2 px-3 text-sm font-semibold text-violet-900 dark:text-violet-200">
                  <Building2 className="h-4 w-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
                  <span>Company Search</span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-1 bottom-0 h-[3px] rounded-t-full bg-gradient-to-r from-violet-600 to-indigo-600"
                  />
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {dataset && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50/80 px-2.5 py-1 text-xs font-semibold text-slate-700 sm:px-3 dark:border-violet-800/60 dark:bg-violet-950/50 dark:text-slate-200">
                  <Database className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" aria-hidden="true" />
                  <span className="tabular-nums">{dataset.companies.length} entities</span>
                </span>
              )}

              <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50/90 px-3 py-1 text-xs text-slate-600 md:inline-flex dark:border-slate-700 dark:bg-slate-800/90 dark:text-slate-300">
                <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">
                  /
                </kbd>
                <span>search</span>
                <span className="mx-0.5 text-slate-300 dark:text-slate-600">·</span>
                <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">
                  Esc
                </kbd>
                <span>clear</span>
              </span>

              <button
                type="button"
                onClick={() => setIsDark((prev) => !prev)}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Light mode' : 'Dark mode'}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:border-violet-500 dark:hover:bg-slate-700"
              >
                {isDark ? (
                  <Sun className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Moon className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Hero Center Content */}
        <section
          aria-labelledby="page-heading"
          className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-8 pt-8 text-center sm:px-6 sm:pb-10 sm:pt-11"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200/90 bg-white/90 px-3.5 py-1 text-xs font-semibold text-violet-700 shadow-xs dark:border-violet-700/60 dark:bg-slate-900/80 dark:text-violet-300">
            <Zap className="h-3.5 w-3.5 fill-violet-600 text-violet-600 dark:fill-violet-400 dark:text-violet-400" aria-hidden="true" />
            Instant Indian Corporate Registry Lookup
          </span>

          <h1
            id="page-heading"
            tabIndex={-1}
            className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.12] dark:text-white"
          >
            Find the right company — even with{' '}
            <span className="bg-gradient-to-r from-violet-600 via-indigo-600 to-blue-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-indigo-400 dark:to-sky-400">
              typos, old{' '}
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-sky-400">
                  names
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 12"
                  fill="none"
                  className="pointer-events-none absolute -bottom-1 left-0 w-full text-violet-500/80 dark:text-violet-400/80"
                >
                  <path
                    d="M2 9 C48 2, 128 2, 178 8"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              , or twins
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Built for CAs, corporate lawyers, and compliance teams. Search by legal name,
            former name, or partial CIN with zero login.
          </p>

          <div className="mt-7">
            <SearchBar
              query={query}
              recentSearches={recentSearches}
              onChange={handleQueryChange}
              onSubmit={scrollToResultsTop}
              onClear={() => handleQueryChange('')}
              onClearRecent={handleClearRecent}
              inputRef={searchInputRef}
              isTruncatedForFuzzy={outcome.isQueryTruncatedForFuzzy}
            />
          </div>

          {/* Elevated White Segmented Status Bar Card */}
          {dataset && (
            <StatusDistributionBar
              statuses={dataset.statuses}
              counts={datasetStatusCounts}
              total={dataset.companies.length}
              renamedCount={dataset.renamedCount}
              stateCount={dataset.states.length}
              activeStatus={filters.status}
              onSelectStatus={(status) => {
                setFilters((prev) => ({ ...prev, status }));
                setCurrentPage(1);
                scrollToResultsTop();
              }}
            />
          )}
        </section>
      </div>

      {/* Main Content Area */}
      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Error State */}
        {loadError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            <div>
              <p className="font-semibold">Could not load company dataset</p>
              <p className="mt-0.5 text-rose-800">{loadError}</p>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && !loadError && (
          <div className="space-y-4" aria-busy="true" aria-label="Loading companies">
            <div className="h-24 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            <div className="space-y-3">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          </div>
        )}

        {/* Loaded App Body */}
        {dataset && !loadError && (
          <div className="space-y-5">
            {/* Clickable 3-scenario showcase on initial clean load */}
            {!hasQuery && !outcome.hasActiveFilters && (
              <SearchScenarios onPickQuery={handlePickSample} />
            )}

            <div ref={resultsTopRef} className="scroll-mt-20">
              <FilterBar
                filters={filters}
                sortBy={sortBy}
                viewMode={viewMode}
                states={dataset.states}
                statuses={dataset.statuses}
                statusCounts={statusBreakdown.counts}
                allStatusCount={statusBreakdown.allCount}
                shownCount={sortedResults.length}
                totalCount={outcome.totalCount}
                durationMs={outcome.durationMs}
                hasQuery={hasQuery}
                onStateChange={(state) => {
                  setFilters((prev) => ({ ...prev, state }));
                  setCurrentPage(1);
                }}
                onStatusChange={(status) => {
                  setFilters((prev) => ({ ...prev, status }));
                  setCurrentPage(1);
                }}
                onSortChange={(nextSort) => {
                  setSortBy(nextSort);
                  setCurrentPage(1);
                }}
                onViewModeChange={setViewMode}
                onExportCsv={handleExportCsv}
                onResetFilters={handleResetFilters}
              />
            </div>

            {/* Empty States */}
            {isHiddenByFilter && (
              <EmptyState
                mode="hidden-by-filter"
                query={query}
                filters={filters}
                hiddenByFilterCount={outcome.hiddenByFilterCount}
                onClearFilters={handleResetFilters}
                onClearQuery={() => handleQueryChange('')}
                onPickSample={handlePickSample}
              />
            )}

            {isTrueZero && (
              <EmptyState
                mode="true-zero"
                query={query}
                filters={filters}
                hiddenByFilterCount={0}
                onClearFilters={handleResetFilters}
                onClearQuery={() => handleQueryChange('')}
                onPickSample={handlePickSample}
              />
            )}

            {/* Results Section */}
            {pagedResults.length > 0 && (
              <section aria-label="Company search results" className="space-y-3">
                {/* Contextual Insight Banners */}
                {onlyFuzzyHits && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-violet-200 bg-violet-50/80 px-4 py-2.5 text-xs text-violet-950">
                    <SpellCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-violet-600"
                      aria-hidden="true"
                    />
                    <p className="leading-snug">
                      No exact match for{' '}
                      <span className="font-semibold">“{query.trim()}”</span> — showing{' '}
                      <span className="font-semibold">{sortedResults.length}</span>{' '}
                      closest spelling {sortedResults.length === 1 ? 'match' : 'matches'}.
                    </p>
                  </div>
                )}

                {oldNameHitCount > 0 && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs text-amber-950">
                    <History
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                      aria-hidden="true"
                    />
                    <p className="leading-snug">
                      Found{' '}
                      <span className="font-semibold">
                        {oldNameHitCount} renamed{' '}
                        {oldNameHitCount === 1 ? 'company' : 'companies'}
                      </span>{' '}
                      matching a former legal name — highlighted below.
                    </p>
                  </div>
                )}

                {sharedNameInResults && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50/75 px-4 py-2.5 text-xs text-indigo-950">
                    <div className="flex items-start gap-2.5">
                      <GitCompare
                        className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600"
                        aria-hidden="true"
                      />
                      <p className="leading-snug">
                        <span className="font-semibold">Near-twins detected:</span> compare{' '}
                        <span className="font-medium">Status</span>,{' '}
                        <span className="font-medium">CIN</span>,{' '}
                        <span className="font-medium">State</span>,{' '}
                        <span className="font-medium">Year</span>, and{' '}
                        <span className="font-medium">Paid-up Capital</span> carefully.
                      </p>
                    </div>
                    {viewMode === 'cards' && (
                      <button
                        type="button"
                        onClick={() => setViewMode('table')}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-indigo-300 bg-white px-2.5 text-[11px] font-semibold text-indigo-700 transition-colors hover:bg-indigo-100"
                      >
                        <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Compare side-by-side</span>
                      </button>
                    )}
                  </div>
                )}

                {hasQuery && outcome.hiddenByFilterCount > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-xs text-indigo-900 shadow-2xs">
                    <span>
                      <span className="font-semibold">{outcome.hiddenByFilterCount}</span>{' '}
                      more {outcome.hiddenByFilterCount === 1 ? 'match' : 'matches'} hidden
                      by active filters.
                    </span>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-900"
                    >
                      Show all {outcome.unfilteredMatchCount} matches
                    </button>
                  </div>
                )}

                {!hasQuery && !outcome.hasActiveFilters && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Or browse all companies
                    </h2>
                    <span className="text-xs text-slate-400">
                      Click any company to view full registry details
                    </span>
                  </div>
                )}

                {/* Cards OR Side-by-Side Compare Table */}
                {viewMode === 'table' ? (
                  <CompanyCompareTable
                    items={pagedResults}
                    query={query}
                    onSelect={(company: CompanyRecord) =>
                      setSelectedItem(
                        sortedResults.find((r) => r.company.id === company.id) ??
                          pagedResults[0]
                      )
                    }
                    onCopiedCin={showCopyToast}
                  />
                ) : (
                  <ul role="list" className="space-y-3">
                    {pagedResults.map((item, idx) => (
                      <li key={item.company.id}>
                        <CompanyCard
                          item={item}
                          query={query}
                          baseNameCount={
                            dataset.baseNameCounts[item.company.nameStripped] ?? 1
                          }
                          index={idx}
                          onSelect={(company: CompanyRecord) =>
                            setSelectedItem(
                              sortedResults.find((r) => r.company.id === company.id) ?? item
                            )
                          }
                          onCopiedCin={showCopyToast}
                        />
                      </li>
                    ))}
                  </ul>
                )}

                {/* Proper Numbered Pagination */}
                <div className="pt-2">
                  <Pagination
                    currentPage={safePage}
                    totalItems={sortedResults.length}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                  />
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 dark:text-slate-400">
          <p>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              FileSure Company Search
            </span>{' '}
            — Client-side corporate registry lookup (React, TypeScript, PapaParse, Fuse.js)
          </p>
          <p>Built by Jayraj Sanjay Sanas · FileSure Take-Home Assignment</p>
        </div>
      </footer>

      {/* Back to top floating button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-6 right-5 z-30 inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-md transition-all hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      )}

      {/* Subtle Copy CIN Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="toast-pop fixed bottom-6 left-1/2 z-50 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-slate-900 px-4 py-2 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          <span className="font-mono">{toastMessage}</span>
        </div>
      )}

      {/* Native <dialog> Detail Drawer */}
      <CompanyDetailDrawer
        company={selectedItem?.company ?? null}
        matchedOldName={selectedItem?.matchedOldName ?? false}
        onClose={() => setSelectedItem(null)}
        onNotify={showToast}
      />
    </div>
  );
}
