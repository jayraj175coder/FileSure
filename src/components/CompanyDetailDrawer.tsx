import { useEffect, useId, useRef, useState } from 'react';
import { Check, ClipboardList, Copy, History, X } from 'lucide-react';
import type { CompanyRecord } from '../types/company';
import { decodeCin } from '../utils/cinDecoder';
import { copyText } from '../utils/clipboard';
import { formatCompanySummary } from '../utils/export';
import { formatIndianCurrency, getStatusStyle } from '../utils/statusStyles';

interface CompanyDetailDrawerProps {
  company: CompanyRecord | null;
  matchedOldName: boolean;
  onClose: () => void;
  onNotify?: (message: string) => void;
}

export function CompanyDetailDrawer({
  company,
  matchedOldName,
  onClose,
  onNotify,
}: CompanyDetailDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [copiedCin, setCopiedCin] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Open / close the native modal <dialog> cleanly
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (company) {
      if (!dialog.open) {
        dialog.showModal();
      }
      setCopiedCin(false);
      setCopiedSummary(false);
    } else if (dialog.open) {
      dialog.close();
    }
  }, [company]);

  // Fallback light-dismiss for browsers without native `closedby` (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const handleCloseEvent = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = '';
    onClose();
  };

  const handleCopyCin = async () => {
    if (!company?.cin) return;
    await copyText(company.cin);
    setCopiedCin(true);
    onNotify?.(`Copied CIN ${company.cin}`);
    window.setTimeout(() => setCopiedCin(false), 1800);
  };

  const handleCopySummary = async () => {
    if (!company) return;
    await copyText(formatCompanySummary(company));
    setCopiedSummary(true);
    onNotify?.('Copied legal summary to clipboard');
    window.setTimeout(() => setCopiedSummary(false), 1800);
  };

  const statusStyle = company ? getStatusStyle(company.status) : null;
  const cinSegments = company?.cin ? decodeCin(company.cin) : null;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      onClose={handleCloseEvent}
      className="detail-drawer"
    >
      {company && statusStyle && (
        <>
          {/* Sticky Drawer Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle.badge}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                    aria-hidden="true"
                  />
                  {company.status}
                </span>
                {company.companyClass && (
                  <span className="text-xs font-medium text-slate-500">
                    {company.companyClass}
                  </span>
                )}
              </div>

              <h1
                id={titleId}
                className="mt-2 text-lg font-bold leading-snug text-slate-900 break-words sm:text-xl dark:text-white"
              >
                {company.name}
              </h1>

              {company.cin && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-slate-900 break-all">
                    {company.cin}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCin}
                    className={`inline-flex min-h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                      copiedCin
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700'
                    }`}
                  >
                    {copiedCin ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copied CIN</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy CIN</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className={`inline-flex min-h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors ${
                      copiedSummary
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                        : 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                    }`}
                  >
                    {copiedSummary ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copied summary</span>
                      </>
                    ) : (
                      <>
                        <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy summary</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close company details"
              autoFocus
              className="inline-flex min-h-10 min-w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
            {/* Former Name Callout */}
            {company.oldName && (
              <div
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
                  matchedOldName
                    ? 'border-amber-300 bg-amber-50 text-amber-950'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <History
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    matchedOldName ? 'text-amber-700' : 'text-slate-500'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide opacity-80">
                    {matchedOldName ? 'Matched Former Legal Name' : 'Formerly Known As'}
                  </p>
                  <p className="mt-0.5 font-medium break-words">{company.oldName}</p>
                </div>
              </div>
            )}

            {/* Visual 21-Character CIN Decoder */}
            {cinSegments && (
              <section aria-label="CIN structure breakdown">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  CIN Breakdown
                </h2>
                <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {cinSegments.map((seg) => (
                    <div
                      key={seg.key}
                      className={`rounded-xl border px-2 py-2 text-center ${seg.tone}`}
                    >
                      <p className="font-mono text-xs font-bold tracking-tight tabular-nums">
                        {seg.code}
                      </p>
                      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide opacity-75">
                        {seg.label}
                      </p>
                      <p className="mt-0.5 text-[10px] leading-tight opacity-90">
                        {seg.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Complete CSV Record */}
            <section aria-label="Complete registry record">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Complete Registry Record
              </h2>

              <dl className="mt-2.5 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/60">
                {company.rawFields.map((field) => {
                  const lowerKey = field.key.toLowerCase();
                  const isCapital = lowerKey.includes('capital');
                  const isMono =
                    lowerKey.includes('cin') ||
                    lowerKey.includes('company_number') ||
                    lowerKey.includes('llpin') ||
                    isCapital ||
                    lowerKey.includes('date') ||
                    lowerKey === 'incorporated';
                  const displayValue = isCapital
                    ? formatIndianCurrency(field.value)
                    : field.value;
                  return (
                    <div
                      key={field.key}
                      className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-3"
                    >
                      <dt className="text-xs font-medium text-slate-500">{field.label}</dt>
                      <dd
                        className={`min-w-0 text-sm text-slate-900 break-words sm:col-span-2 dark:text-slate-100 ${
                          isMono ? 'font-mono text-[13px] tabular-nums' : ''
                        }`}
                      >
                        {displayValue}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          </div>

          {/* Drawer Footer */}
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6 dark:border-slate-800 dark:bg-slate-900">
            <span className="text-xs text-slate-600">
              Press{' '}
              <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px]">
                Esc
              </kbd>{' '}
              to close
            </span>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
