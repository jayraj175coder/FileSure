import type { MatchReason } from '../types/company';

interface StatusStyle {
  badge: string;
  dot: string;
}

export function getStatusStyle(status: string): StatusStyle {
  const normalized = status.trim().toLowerCase();

  if (normalized === 'active') {
    return {
      badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      dot: 'bg-emerald-500',
    };
  }
  if (normalized.includes('strike') || normalized.includes('struck')) {
    return {
      badge: 'bg-rose-50 text-rose-800 border-rose-200',
      dot: 'bg-rose-500',
    };
  }
  if (normalized.includes('liquidation') || normalized.includes('insolvency')) {
    return {
      badge: 'bg-amber-50 text-amber-900 border-amber-200',
      dot: 'bg-amber-500',
    };
  }
  if (normalized.includes('dormant')) {
    return {
      badge: 'bg-slate-100 text-slate-700 border-slate-300',
      dot: 'bg-slate-500',
    };
  }
  if (normalized.includes('amalgamat') || normalized.includes('merged')) {
    return {
      badge: 'bg-sky-50 text-sky-800 border-sky-200',
      dot: 'bg-sky-500',
    };
  }

  return {
    badge: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
  };
}

export function getMatchBadgeStyle(reason: MatchReason): string {
  switch (reason) {
    case 'Exact CIN match':
    case 'Exact name match':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'Matched CIN':
      return 'bg-blue-50 text-blue-800 border-blue-200';
    case 'Matched old name':
    case 'Fuzzy match (old name)':
      return 'bg-amber-50 text-amber-900 border-amber-300';
    case 'Matched name prefix':
    case 'Matched company name':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'Fuzzy match':
    case 'Fuzzy match (CIN)':
      return 'bg-violet-50 text-violet-800 border-violet-200';
  }
}

export interface SampleQuery {
  label: string;
  query: string;
  hint: string;
}

export function formatIndianCurrency(raw: string): string {
  const digits = raw.replace(/[^\d.]/g, '');
  const num = Number(digits);
  if (!digits || !Number.isFinite(num)) return raw;
  return `₹${num.toLocaleString('en-IN')}`;
}

export function formatCompactINR(raw: string): string {
  const digits = raw.replace(/[^\d.]/g, '');
  const num = Number(digits);
  if (!digits || !Number.isFinite(num)) return raw;
  if (num >= 1_00_00_000) {
    return `₹${(num / 1_00_00_000).toFixed(2).replace(/\.00$/, '')} Cr`;
  }
  if (num >= 1_00_000) {
    return `₹${(num / 1_00_000).toFixed(1).replace(/\.0$/, '')} L`;
  }
  return `₹${num.toLocaleString('en-IN')}`;
}

export const SAMPLE_QUERIES: SampleQuery[] = [
  { label: 'Chandika Textiles', query: 'Chandika Textiles', hint: 'Near-twins' },
  { label: 'Everline Foods', query: 'Everline Foods', hint: 'Old name' },
  { label: 'Bluepek Infra', query: 'Bluepek Infra', hint: 'Typo' },
  { label: 'U63241UP2023', query: 'U63241UP2023', hint: 'CIN prefix' },
  { label: 'Manthan Logistics', query: 'Manthan Logistics', hint: 'Same-state twins' },
];
