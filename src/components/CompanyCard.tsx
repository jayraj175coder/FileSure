import { useState } from 'react';
import {
  Check,
  ChevronRight,
  Copy,
  GitCompare,
  History,
} from 'lucide-react';
import type { CompanyRecord, SearchResultItem } from '../types/company';
import { copyText } from '../utils/clipboard';
import {
  formatCompactINR,
  getMatchBadgeStyle,
  getStatusStyle,
} from '../utils/statusStyles';
import { highlightMatches } from '../utils/highlight';

interface CompanyCardProps {
  item: SearchResultItem;
  query: string;
  baseNameCount: number;
  index: number;
  onSelect: (company: CompanyRecord) => void;
  onCopiedCin: (cin: string) => void;
}

export function CompanyCard({
  item,
  query,
  baseNameCount,
  index,
  onSelect,
  onCopiedCin,
}: CompanyCardProps) {
  const { company, reason, matchedOldName, matchedCin, tier } = item;
  const statusStyle = getStatusStyle(company.status);
  const [copied, setCopied] = useState(false);
  const isFuzzy = tier === 3;
  const isLookalike = baseNameCount > 1;

  const animationDelayMs = Math.min(index, 7) * 28;

  const handleCopyCin = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!company.cin) return;
    await copyText(company.cin);
    setCopied(true);
    onCopiedCin(company.cin);
    window.setTimeout(() => setCopied(false), 1800);
  };

  // Smooth full-height accent bar without rounded-corner border clipping
  const cardAccentClass = matchedOldName
    ? 'border-amber-300 bg-amber-50/15 before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-amber-500 dark:border-amber-700/60 dark:bg-amber-950/15'
    : isFuzzy
    ? 'border-violet-200 bg-white before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-violet-500 dark:border-violet-700/60 dark:bg-slate-900'
    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900';

  return (
    <article
      style={{ animationDelay: `${animationDelayMs}ms` }}
      className={`result-enter group relative overflow-hidden rounded-2xl border p-4 shadow-xs transition-all hover:border-indigo-300 hover:shadow-md has-[.card-primary-btn:focus-visible]:ring-2 has-[.card-primary-btn:focus-visible]:ring-indigo-600 has-[.card-primary-btn:focus-visible]:ring-offset-2 sm:p-5 ${cardAccentClass}`}
    >
      {/* Top row: Current Legal Name + Status / Match / Lookalike Badges */}
      <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
          <h3 className="text-base font-semibold leading-snug text-slate-900 break-words sm:text-[17px] dark:text-slate-100">
            <button
              type="button"
              onClick={() => onSelect(company)}
              className="card-primary-btn text-left transition-colors after:absolute after:inset-0 after:content-[''] group-hover:text-violet-700 focus-visible:outline-none dark:group-hover:text-violet-400"
            >
              {query.trim() && !matchedOldName && !matchedCin
                ? highlightMatches(company.name, query, 'name')
                : company.name}
            </button>
          </h3>

          <ChevronRight
            className="mt-1 h-4 w-4 shrink-0 text-slate-400 sm:hidden"
            aria-hidden="true"
          />
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {isLookalike && (
            <span className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
              <GitCompare className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{baseNameCount} twins</span>
            </span>
          )}

          {reason && (
            <span
              className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-tight ${getMatchBadgeStyle(
                reason
              )}`}
            >
              {reason}
            </span>
          )}

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle.badge}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
              aria-hidden="true"
            />
            {company.status}
          </span>
        </div>
      </header>

      {/* Old Name Indicator (highlighted with warm amber <mark> when matched) */}
      {company.oldName && (
        <div
          className={`mt-2.5 inline-flex max-w-full items-start gap-2 rounded-xl px-3 py-1.5 text-xs leading-snug ${
            matchedOldName
              ? 'border border-amber-300 bg-amber-50 font-medium text-amber-950'
              : 'border border-slate-100 bg-slate-50 text-slate-600'
          }`}
        >
          <History
            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
              matchedOldName ? 'text-amber-700' : 'text-slate-500'
            }`}
            aria-hidden="true"
          />
          <span className="min-w-0 break-words">
            <span className={matchedOldName ? 'font-semibold' : 'font-medium text-slate-600'}>
              Formerly known as:
            </span>{' '}
            {matchedOldName && query.trim()
              ? highlightMatches(company.oldName, query, 'old')
              : company.oldName}
          </span>
        </div>
      )}

      {/* Structured 4-column metadata grid so near-twins align vertically */}
      <dl className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-3 sm:grid-cols-12 sm:items-center dark:border-slate-800">
        {company.cin && (
          <div className="col-span-2 sm:col-span-5">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              CIN / Company No.
            </dt>
            <dd className="mt-1 flex flex-wrap items-center gap-1.5">
              <span
                title="Corporate Identification Number (unique per legal entity)"
                className={`rounded-md border px-2 py-1 font-mono text-xs font-medium tracking-tight tabular-nums break-all ${
                  matchedCin
                    ? 'border-sky-300 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-slate-50 text-slate-900'
                }`}
              >
                {matchedCin && query.trim()
                  ? highlightMatches(company.cin, query, 'cin')
                  : company.cin}
              </span>

              <button
                type="button"
                onClick={handleCopyCin}
                aria-label={
                  copied
                    ? `Copied CIN ${company.cin}`
                    : `Copy CIN ${company.cin} for ${company.name}`
                }
                className={`relative z-10 inline-flex min-h-10 min-w-10 items-center justify-center gap-1 rounded-md border px-2.5 text-[11px] font-medium transition-colors sm:min-h-8 sm:min-w-8 sm:px-2 ${
                  copied
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </dd>
          </div>
        )}

        <div className="sm:col-span-3">
          <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            State{company.roc ? ' / RoC' : ''}
          </dt>
          <dd className="mt-1 text-xs font-medium text-slate-800 dark:text-slate-200">
            {company.state}
            {company.roc ? ` · ${company.roc}` : ''}
          </dd>
        </div>

        <div className="sm:col-span-2">
          <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Incorporated
          </dt>
          <dd className="mt-1 text-xs font-medium text-slate-800 tabular-nums dark:text-slate-200">
            {company.incorporationYear || '—'}
          </dd>
        </div>

        <div className="col-span-2 flex items-end justify-between gap-2 sm:col-span-2 sm:block">
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Paid-Up Capital
            </dt>
            <dd
              className="mt-1 text-xs font-medium text-slate-800 tabular-nums dark:text-slate-200"
              title={
                company.paidUpCapital
                  ? `₹${Number(company.paidUpCapital.replace(/[^\d.]/g, '')).toLocaleString('en-IN')}`
                  : undefined
              }
            >
              {company.paidUpCapital ? formatCompactINR(company.paidUpCapital) : '—'}
            </dd>
          </div>

          <span
            className="hidden items-center justify-end gap-0.5 text-[11px] font-medium text-indigo-600 transition-transform group-hover:translate-x-0.5 sm:mt-1 sm:inline-flex sm:w-full"
            aria-hidden="true"
          >
            Details
            <ChevronRight className="h-3 w-3" />
          </span>
        </div>
      </dl>
    </article>
  );
}
