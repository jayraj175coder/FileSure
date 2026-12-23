import { ArrowRight, GitCompare, History, SpellCheck } from 'lucide-react';

interface SearchScenariosProps {
  onPickQuery: (query: string) => void;
}

interface ScenarioItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  query: string;
  previewFrom: string;
  previewTo: string;
  cardBg: string;
  ribbonBg: string;
  iconBg: string;
  tagStyle: string;
  arrowBg: string;
  icon: typeof SpellCheck;
}

const SCENARIOS: ScenarioItem[] = [
  {
    id: 'typo',
    tag: 'Misspelled Name',
    title: 'Catches typos automatically',
    description: 'Find results even if the name is misspelled or has variations.',
    query: 'Bluepek Infra',
    previewFrom: 'Bluepek Infra',
    previewTo: 'Bluepeak Infra India Limited',
    cardBg:
      'border-violet-200/80 bg-gradient-to-br from-white via-violet-50/45 to-violet-100/70 hover:border-violet-300 dark:border-violet-800/60 dark:from-slate-900 dark:via-violet-950/35 dark:to-violet-900/30',
    ribbonBg: 'bg-violet-200/45 dark:bg-violet-500/15',
    iconBg:
      'bg-violet-100 text-violet-700 ring-1 ring-violet-200/80 dark:bg-violet-900/60 dark:text-violet-300 dark:ring-violet-700/50',
    tagStyle:
      'bg-violet-100/90 text-violet-800 dark:bg-violet-900/60 dark:text-violet-200',
    arrowBg:
      'bg-violet-100 text-violet-700 group-hover:bg-violet-600 group-hover:text-white dark:bg-violet-900/60 dark:text-violet-200',
    icon: SpellCheck,
  },
  {
    id: 'old-name',
    tag: 'Former Name',
    title: 'Finds renamed companies',
    description: 'Search by old names and immediately highlight what changed.',
    query: 'Everline Foods',
    previewFrom: 'Everline Foods',
    previewTo: 'Quillon Agro India Pvt Ltd',
    cardBg:
      'border-emerald-200/80 bg-gradient-to-br from-white via-emerald-50/45 to-teal-100/65 hover:border-emerald-300 dark:border-emerald-800/60 dark:from-slate-900 dark:via-emerald-950/30 dark:to-teal-900/25',
    ribbonBg: 'bg-emerald-200/45 dark:bg-emerald-500/15',
    iconBg:
      'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-emerald-900/60 dark:text-emerald-300 dark:ring-emerald-700/50',
    tagStyle:
      'bg-emerald-100/90 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200',
    arrowBg:
      'bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-900/60 dark:text-emerald-200',
    icon: History,
  },
  {
    id: 'near-twin',
    tag: 'Near-Twins',
    title: 'Tells lookalikes apart',
    description: 'Distinguish similar names by CIN, status, year, and capital.',
    query: 'Manthan Logistics',
    previewFrom: 'Manthan Logistics',
    previewTo: '5 entities · 2 active in TG',
    cardBg:
      'border-sky-200/80 bg-gradient-to-br from-white via-sky-50/45 to-indigo-100/65 hover:border-sky-300 dark:border-sky-800/60 dark:from-slate-900 dark:via-sky-950/30 dark:to-indigo-900/30',
    ribbonBg: 'bg-sky-200/45 dark:bg-sky-500/15',
    iconBg:
      'bg-sky-100 text-blue-700 ring-1 ring-sky-200/80 dark:bg-sky-900/60 dark:text-sky-300 dark:ring-sky-700/50',
    tagStyle:
      'bg-sky-100/90 text-blue-800 dark:bg-sky-900/60 dark:text-sky-200',
    arrowBg:
      'bg-sky-100 text-blue-700 group-hover:bg-blue-600 group-hover:text-white dark:bg-sky-900/60 dark:text-sky-200',
    icon: GitCompare,
  },
];

export function SearchScenarios({ onPickQuery }: SearchScenariosProps) {
  return (
    <section aria-label="Example searches" className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {SCENARIOS.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onPickQuery(item.query)}
            className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border p-5 text-left shadow-sm shadow-indigo-950/5 transition-all hover:-translate-y-0.5 hover:shadow-md ${item.cardBg}`}
          >
            {/* Decorative soft diagonal swoosh matching the reference card aesthetic */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute -right-8 -top-10 h-28 w-28 rotate-12 rounded-3xl ${item.ribbonBg}`}
            />

            <div className="relative flex w-full items-start gap-3.5">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-xs ${item.iconBg}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${item.tagStyle}`}
                >
                  {item.tag}
                </span>
                <h2 className="mt-1.5 text-[15px] font-bold leading-snug text-slate-900 dark:text-white">
                  {item.title}
                </h2>
              </div>
            </div>

            <div className="relative mt-3 flex w-full flex-1 items-end justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
                <p className="mt-2 truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  <span className="font-mono text-slate-700 dark:text-slate-200">
                    “{item.previewFrom}”
                  </span>{' '}
                  → {item.previewTo}
                </p>
              </div>

              <span
                aria-hidden="true"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${item.arrowBg}`}
              >
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </button>
        );
      })}
    </section>
  );
}
