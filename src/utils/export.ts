import type { CompanyRecord } from '../types/company';
import { formatIndianCurrency } from './statusStyles';

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Formats a concise one-line legal citation summary ready to paste into
 * emails, compliance memos, or audit notes.
 */
export function formatCompanySummary(company: CompanyRecord): string {
  const parts: string[] = [
    company.oldName
      ? `${company.name} (formerly ${company.oldName})`
      : company.name,
  ];
  if (company.cin) parts.push(`CIN: ${company.cin}`);
  if (company.status) parts.push(company.status);
  if (company.state) parts.push(company.state);
  if (company.incorporationDate) {
    parts.push(`Inc. ${company.incorporationDate}`);
  } else if (company.incorporationYear) {
    parts.push(`Inc. ${company.incorporationYear}`);
  }
  if (company.paidUpCapital) {
    parts.push(`Paid-up: ${formatIndianCurrency(company.paidUpCapital)}`);
  }
  return parts.join(' | ');
}

/**
 * Downloads the currently filtered/sorted company list as a UTF-8 CSV file
 * using the original dataset headers.
 */
export function downloadCompaniesCsv(
  companies: CompanyRecord[],
  headers: string[],
  filename = 'filesure-filtered-companies.csv'
): void {
  if (companies.length === 0 || headers.length === 0) return;

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...companies.map((company) => {
      const byKey = new Map(company.rawFields.map((f) => [f.key, f.value]));
      return headers.map((h) => escapeCsvCell(byKey.get(h) ?? '')).join(',');
    }),
  ];

  const blob = new Blob([lines.join('\n') + '\n'], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
