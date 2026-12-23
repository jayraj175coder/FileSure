import { useState } from 'react';
import { Check, Copy, History } from 'lucide-react';
import type { CompanyRecord, SearchResultItem } from '../types/company';
import { copyText } from '../utils/clipboard';
import { formatCompactINR, getMatchBadgeStyle, getStatusStyle } from '../utils/statusStyles';
import { highlightMatches } from '../utils/highlight';

interface CompanyCompareTableProps {
  items: SearchResultItem[];
  query: string;
  onSelect: (company: CompanyRecord) => void;
  onCopiedCin: (cin: string) => void;
}

export function CompanyCompareTable({
  items,
  query,
  onSelect,
  onCopiedCin,
}: CompanyCompareTableProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (company: CompanyRecord) => {
    if (!company.cin) return;
    await copyText(company.cin);
    setCopiedId(company.id);
    onCopiedCin(company.cin);
    window.setTimeout(() => setCopiedId((prev) => (prev === company.id ? null : prev)), 1800);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <p className="border-b border-slate-100 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-500 sm:hidden dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-400">
        Swipe sideways to compare all columns →
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[740px] border-collapse text-left text-xs">
          <caption className="visually-hidden">
            Side-by-side comparison of matching companies
          </caption>
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-300">
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-slate-50 px-4 py-3 shadow-[1px_0_0_#e2e8f0] dark:bg-slate-800 dark:shadow-[1px_0_0_#334155]">
                Company &amp; Former Name
              </th>
              <th scope="col" className="px-3 py-3">Status</th>
              <th scope="col" className="px-3 py-3">CIN / Company No.</th>
              <th scope="col" className="px-3 py-3">State</th>
              <th scope="col" className="px-3 py-3">Inc.</th>
              <th scope="col" className="px-4 py-3 text-right">Paid-Up Capital</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => {
              const { company, reason, matchedOldName, matchedCin } = item;
              const statusStyle = getStatusStyle(company.status);
              const isCopied = copiedId === company.id;
              const stickyBg = matchedOldName
                ? 'bg-amber-50 dark:bg-amber-950/30'
                : 'bg-white dark:bg-slate-900';

              return (
                <tr
                  key={company.id}
                  className={`group transition-colors hover:bg-indigo-50/40 dark:hover:bg-slate-800/70 ${
                    matchedOldName
                      ? 'bg-amber-50/30 dark:bg-amber-950/20'
                      : 'bg-white dark:bg-slate-900'
                  }`}
                >
                  <td
                    className={`sticky left-0 z-10 px-4 py-3 align-top shadow-[1px_0_0_#f1f5f9] transition-colors group-hover:bg-indigo-50/60 dark:shadow-[1px_0_0_#1e293b] dark:group-hover:bg-slate-800 ${stickyBg}`}
                  >
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => onSelect(company)}
                        className="text-left text-[13px] font-semibold text-slate-900 hover:text-violet-700 hover:underline dark:text-slate-100 dark:hover:text-violet-400"
                      >
                        {query.trim() && !matchedOldName && !matchedCin
                          ? highlightMatches(company.name, query, 'name')
                          : company.name}
                      </button>
                      {company.oldName && (
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] ${
                            matchedOldName ? 'font-medium text-amber-900' : 'text-slate-600'
                          }`}
                        >
                          <History
                            className={`h-3 w-3 shrink-0 ${
                              matchedOldName ? 'text-amber-700' : 'text-slate-500'
                            }`}
                            aria-hidden="true"
                          />
                          <span>
                            Was:{' '}
                            {matchedOldName && query.trim()
                              ? highlightMatches(company.oldName, query, 'old')
                              : company.oldName}
                          </span>
                        </span>
                      )}
                      {reason && (
                        <span
                          className={`inline-flex w-fit items-center rounded border px-1.5 py-0.5 text-[11px] font-semibold ${getMatchBadgeStyle(
                            reason
                          )}`}
                        >
                          {reason}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-3 align-top whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusStyle.badge}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                        aria-hidden="true"
                      />
                      {company.status}
                    </span>
                  </td>

                  <td className="px-3 py-3 align-top whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`font-mono text-xs font-medium tabular-nums ${
                          matchedCin ? 'text-sky-900' : 'text-slate-800'
                        }`}
                      >
                        {matchedCin && query.trim()
                          ? highlightMatches(company.cin, query, 'cin')
                          : company.cin}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(company)}
                        aria-label={`Copy CIN ${company.cin} for ${company.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 sm:h-8 sm:w-8"
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </td>

                  <td className="px-3 py-3 align-top whitespace-nowrap text-slate-700">
                    {company.state}
                  </td>

                  <td className="px-3 py-3 align-top whitespace-nowrap font-mono text-slate-700 tabular-nums">
                    {company.incorporationYear || '—'}
                  </td>

                  <td className="px-4 py-3 align-top text-right whitespace-nowrap font-mono font-medium text-slate-800 tabular-nums">
                    {company.paidUpCapital ? formatCompactINR(company.paidUpCapital) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
