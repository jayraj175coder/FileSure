/**
 * Legal entity suffix and connector tokens removed during Tier 2 / Tier 3
 * normalization so queries like "Kaveri Fintech Pvt Ltd" match
 * "Kaveri FinTech Private Limited" and "Mehta Sons" matches "Mehta & Sons".
 */
const LEGAL_STOP_WORDS = new Set([
  'private',
  'pvt',
  'limited',
  'ltd',
  'llp',
  'opc',
  'inc',
  'incorporated',
  'corp',
  'corporation',
  'co',
  'company',
  'and',
]);

/**
 * Strips punctuation (including &, ., -, /, commas, parentheses),
 * lowercases, and collapses whitespace into single spaces.
 */
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalizes text and strips common Indian corporate legal suffixes
 * (Pvt., Private, Ltd., Limited, LLP, &, etc.).
 * Falls back to normalized text if stripping removes every token.
 */
export function stripLegalSuffixes(value: string): string {
  const normalized = normalizeText(value);
  if (!normalized) return '';

  const tokens = normalized.split(' ').filter((token) => !LEGAL_STOP_WORDS.has(token));
  return tokens.length > 0 ? tokens.join(' ') : normalized;
}

/**
 * Normalizes CIN / LLPIN strings by uppercasing and stripping spaces and hyphens
 * so "AAM-4821" and "aam4821" match identically.
 */
export function normalizeCin(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Turns a snake_case, kebab-case, or camelCase CSV header into a readable label.
 */
export function formatHeaderLabel(header: string): string {
  const overrides: Record<string, string> = {
    cin: 'CIN / LLPIN',
    company_number: 'Company Number (CIN)',
    llpin: 'LLPIN',
    roc: 'Registrar of Companies (RoC)',
    old_name: 'Former Name',
    name: 'Legal Name',
    company_name: 'Legal Name',
    incorporated: 'Incorporated Date',
    incorporation_year: 'Incorporation Year',
    incorporation_date: 'Incorporation Date',
    company_class: 'Company Class',
    authorized_capital: 'Authorized Capital (INR)',
    paid_up_capital: 'Paid-Up Capital (INR)',
    paid_up_capital_inr: 'Paid-Up Capital (INR)',
    registered_address: 'Registered Address',
    nic_code: 'NIC Code',
  };

  const lower = header.trim().toLowerCase();
  if (overrides[lower]) return overrides[lower];

  return header
    .replace(/[_-]+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
    .trim();
}
