import Papa from 'papaparse';
import type { CompanyRecord, LoadedDataset, RawField } from '../types/company';
import {
  formatHeaderLabel,
  normalizeCin,
  normalizeText,
  stripLegalSuffixes,
} from './normalize.ts';

type CsvRow = Record<string, string | undefined>;

const HEADER_ALIASES = {
  cin: ['cin', 'company_number', 'company number', 'cin_number', 'llpin', 'registration_number', 'corporate_identification_number'],
  name: ['name', 'company_name', 'company name', 'legal_name', 'legal name', 'entity_name', 'current_name'],
  oldName: ['old_name', 'old name', 'former_name', 'former name', 'previous_name', 'previous name', 'formerly_known_as'],
  status: ['status', 'company_status', 'company status', 'entity_status', 'listing_status'],
  state: ['state', 'registered_state', 'state_name', 'state / ut'],
  roc: ['roc', 'roc_code', 'registrar', 'roc_location', 'roc location'],
  incorporationYear: ['incorporation_year', 'incorporation year', 'inc_year', 'year_of_incorporation', 'year'],
  incorporationDate: ['incorporated', 'incorporation_date', 'incorporation date', 'date_of_incorporation', 'doi', 'inc_date'],
  companyClass: ['company_class', 'company class', 'class', 'entity_type', 'company_type'],
  category: ['category', 'company_category', 'company category', 'sub_category'],
  authorizedCapital: ['authorized_capital', 'authorized capital', 'authorised_capital', 'auth_capital'],
  paidUpCapital: ['paid_up_capital_inr', 'paid_up_capital', 'paid up capital', 'paidup_capital'],
  activity: ['activity', 'principal_business_activity', 'business_activity', 'nic_description', 'sector', 'industry'],
  registeredAddress: ['registered_address', 'registered address', 'address', 'registered_office_address'],
};

function findHeader(headers: string[], aliases: string[]): string | undefined {
  const normalizedMap = new Map<string, string>();
  for (const h of headers) {
    normalizedMap.set(h.trim().toLowerCase(), h);
  }
  for (const alias of aliases) {
    const found = normalizedMap.get(alias);
    if (found) return found;
  }
  return undefined;
}

function getValue(row: CsvRow, header?: string): string {
  if (!header) return '';
  return (row[header] ?? '').trim();
}

function extractYear(rawYear: string, rawDate: string, cin: string): string {
  if (/^\d{4}$/.test(rawYear)) return rawYear;
  const dateMatch = rawDate.match(/\b(19|20)\d{2}\b/);
  if (dateMatch) return dateMatch[0];
  // Standard 21-char Indian CIN encodes incorporation year at indices 8..12
  const cinMatch = cin.match(/^[LU]\d{5}[A-Z]{2}((?:19|20)\d{2})[A-Z]{3}\d{6}$/);
  if (cinMatch) return cinMatch[1];
  return rawYear;
}

export function parseCompaniesCsv(csvText: string): LoadedDataset {
  const parsed = Papa.parse<CsvRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.replace(/^\uFEFF/, '').trim(),
  });

  const headers = (parsed.meta.fields ?? []).filter(Boolean);
  const col = {
    cin: findHeader(headers, HEADER_ALIASES.cin),
    name: findHeader(headers, HEADER_ALIASES.name),
    oldName: findHeader(headers, HEADER_ALIASES.oldName),
    status: findHeader(headers, HEADER_ALIASES.status),
    state: findHeader(headers, HEADER_ALIASES.state),
    roc: findHeader(headers, HEADER_ALIASES.roc),
    incorporationYear: findHeader(headers, HEADER_ALIASES.incorporationYear),
    incorporationDate: findHeader(headers, HEADER_ALIASES.incorporationDate),
    companyClass: findHeader(headers, HEADER_ALIASES.companyClass),
    category: findHeader(headers, HEADER_ALIASES.category),
    authorizedCapital: findHeader(headers, HEADER_ALIASES.authorizedCapital),
    paidUpCapital: findHeader(headers, HEADER_ALIASES.paidUpCapital),
    activity: findHeader(headers, HEADER_ALIASES.activity),
    registeredAddress: findHeader(headers, HEADER_ALIASES.registeredAddress),
  };

  const companies: CompanyRecord[] = [];
  const stateSet = new Set<string>();
  const statusSet = new Set<string>();

  parsed.data.forEach((row, index) => {
    const name = getValue(row, col.name);
    const cin = getValue(row, col.cin);
    if (!name && !cin) return;

    const oldName = getValue(row, col.oldName);
    const status = getValue(row, col.status) || 'Unknown';
    const state = getValue(row, col.state) || 'Unknown';
    const roc = getValue(row, col.roc);
    const incorporationDate = getValue(row, col.incorporationDate);
    const incorporationYear = extractYear(
      getValue(row, col.incorporationYear),
      incorporationDate,
      cin.toUpperCase()
    );

    if (state) stateSet.add(state);
    if (status) statusSet.add(status);

    const rawFields: RawField[] = headers
      .map((header) => ({
        key: header,
        label: formatHeaderLabel(header),
        value: getValue(row, header),
      }))
      .filter((f) => f.value !== '');

    companies.push({
      id: cin || `row-${index}`,
      cin,
      name: name || cin,
      oldName,
      status,
      state,
      roc,
      incorporationYear,
      incorporationDate,
      companyClass: getValue(row, col.companyClass),
      category: getValue(row, col.category),
      authorizedCapital: getValue(row, col.authorizedCapital),
      paidUpCapital: getValue(row, col.paidUpCapital),
      activity: getValue(row, col.activity),
      registeredAddress: getValue(row, col.registeredAddress),
      cinNormalized: normalizeCin(cin),
      nameNormalized: normalizeText(name),
      nameStripped: stripLegalSuffixes(name),
      oldNameNormalized: normalizeText(oldName),
      oldNameStripped: stripLegalSuffixes(oldName),
      rawFields,
    });
  });

  // Sort alphabetically so near-twins sit adjacent when browsing
  companies.sort((a, b) => a.name.localeCompare(b.name));

  // Count how many entities share the same stripped base name for near-twin badges
  const baseNameCounts: Record<string, number> = {};
  let renamedCount = 0;
  let activeCount = 0;
  for (const company of companies) {
    if (company.nameStripped) {
      baseNameCounts[company.nameStripped] = (baseNameCounts[company.nameStripped] ?? 0) + 1;
    }
    if (company.oldName) renamedCount += 1;
    if (company.status.trim().toLowerCase() === 'active') activeCount += 1;
  }

  return {
    companies,
    states: Array.from(stateSet).sort((a, b) => a.localeCompare(b)),
    statuses: Array.from(statusSet).sort((a, b) => {
      // Put "Active" first for usability, then alphabetical
      if (a === 'Active') return -1;
      if (b === 'Active') return 1;
      return a.localeCompare(b);
    }),
    headers,
    baseNameCounts,
    renamedCount,
    activeCount,
  };
}

export async function loadCompanies(): Promise<LoadedDataset> {
  const response = await fetch('/companies.csv');
  if (!response.ok) {
    throw new Error(`Failed to load companies.csv (HTTP ${response.status}).`);
  }
  const csvText = await response.text();
  return parseCompaniesCsv(csvText);
}
