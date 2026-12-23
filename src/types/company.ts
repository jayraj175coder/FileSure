export interface RawField {
  key: string;
  label: string;
  value: string;
}

export interface CompanyRecord {
  id: string;
  cin: string;
  name: string;
  oldName: string;
  status: string;
  state: string;
  roc: string;
  incorporationYear: string;
  incorporationDate: string;
  companyClass: string;
  category: string;
  authorizedCapital: string;
  paidUpCapital: string;
  activity: string;
  registeredAddress: string;
  /** Pre-computed normalized fields for sub-10ms hybrid search */
  cinNormalized: string;
  nameNormalized: string;
  nameStripped: string;
  oldNameNormalized: string;
  oldNameStripped: string;
  /** All original CSV columns preserved for the detail drawer */
  rawFields: RawField[];
}

export type MatchTier = 0 | 1 | 2 | 3;

export type MatchReason =
  | 'Exact CIN match'
  | 'Matched CIN'
  | 'Exact name match'
  | 'Matched name prefix'
  | 'Matched company name'
  | 'Matched old name'
  | 'Fuzzy match'
  | 'Fuzzy match (old name)'
  | 'Fuzzy match (CIN)';

export interface SearchResultItem {
  company: CompanyRecord;
  tier: MatchTier;
  score: number;
  reason: MatchReason | null;
  matchedOldName: boolean;
  matchedCin: boolean;
}

export interface SearchOutcome {
  results: SearchResultItem[];
  totalCount: number;
  unfilteredMatchCount: number;
  hiddenByFilterCount: number;
  durationMs: number;
  hasActiveFilters: boolean;
  isQueryTruncatedForFuzzy: boolean;
}

export interface FilterState {
  state: string;
  status: string;
}

export interface LoadedDataset {
  companies: CompanyRecord[];
  states: string[];
  statuses: string[];
  headers: string[];
  /** Number of entities in the full dataset sharing the same stripped base name */
  baseNameCounts: Record<string, number>;
  /** Summary counts for the hero dataset strip */
  renamedCount: number;
  activeCount: number;
}
