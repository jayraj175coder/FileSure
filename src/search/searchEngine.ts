import Fuse from 'fuse.js';
import type {
  CompanyRecord,
  FilterState,
  MatchReason,
  MatchTier,
  SearchOutcome,
  SearchResultItem,
} from '../types/company';
import { normalizeCin, normalizeText, stripLegalSuffixes } from '../data/normalize.ts';

/**
 * Cap fuzzy query length so pasting 200–1000 character strings never stalls
 * Fuse.js Bitap matching while still running exact/substring checks safely.
 */
const MAX_FUZZY_QUERY_LENGTH = 32;
const MAX_FUZZY_RESULTS = 40;
/**
 * Maximum pure-field Fuse.js score to accept (0 = exact, 1 = complete mismatch).
 * Keeping separate single-key Fuse indexes avoids multi-key weight dilution.
 */
const FUZZY_NAME_CUTOFF = 0.38;
const FUZZY_CIN_CUTOFF = 0.3;
const EMBEDDED_CIN_REGEX = /[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}/i;

function parseCapital(raw: string): number {
  const num = Number(raw.replace(/[^\d.]/g, ''));
  return Number.isFinite(num) ? num : 0;
}

export interface CompanySearchEngine {
  search: (query: string, filters: FilterState) => SearchOutcome;
}

export function createSearchEngine(companies: CompanyRecord[]): CompanySearchEngine {
  const companiesWithOldName = companies.filter((c) => c.oldNameStripped.length > 0);

  // Separate single-key indexes prevent Fuse.js multi-key score dilution
  // and guarantee accurate match attribution ("Matched old name" vs "Fuzzy match").
  const nameFuse = new Fuse(companies, {
    includeScore: true,
    ignoreLocation: true,
    minMatchCharLength: 2,
    threshold: FUZZY_NAME_CUTOFF,
    keys: ['nameStripped'],
  });

  const oldNameFuse = new Fuse(companiesWithOldName, {
    includeScore: true,
    ignoreLocation: true,
    minMatchCharLength: 2,
    threshold: FUZZY_NAME_CUTOFF,
    keys: ['oldNameStripped'],
  });

  const cinFuse = new Fuse(companies, {
    includeScore: true,
    ignoreLocation: true,
    minMatchCharLength: 3,
    threshold: FUZZY_CIN_CUTOFF,
    keys: ['cinNormalized'],
  });

  function applyFilters(items: SearchResultItem[], filters: FilterState): SearchResultItem[] {
    if (!filters.state && !filters.status) return items;
    return items.filter(({ company }) => {
      if (filters.state && company.state !== filters.state) return false;
      if (filters.status && company.status !== filters.status) return false;
      return true;
    });
  }

  function search(rawQuery: string, filters: FilterState): SearchOutcome {
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const hasActiveFilters = Boolean(filters.state || filters.status);
    const trimmed = rawQuery.trim();

    if (!trimmed) {
      const allItems: SearchResultItem[] = companies.map((company) => ({
        company,
        tier: 0,
        score: 0,
        reason: null,
        matchedOldName: false,
        matchedCin: false,
      }));
      const filtered = applyFilters(allItems, filters);
      const end = typeof performance !== 'undefined' ? performance.now() : Date.now();

      return {
        results: filtered,
        totalCount: companies.length,
        unfilteredMatchCount: companies.length,
        hiddenByFilterCount: 0,
        durationMs: Math.max(0, end - start),
        hasActiveFilters,
        isQueryTruncatedForFuzzy: false,
      };
    }

    const embeddedCin = trimmed.match(EMBEDDED_CIN_REGEX)?.[0];
    const qNorm = normalizeText(trimmed);
    const qStripped = stripLegalSuffixes(trimmed);
    const qCin = normalizeCin(embeddedCin ?? trimmed);
    const rawTokens = qStripped ? qStripped.split(' ').filter(Boolean) : [];
    // Drop 1-character tokens in multi-word queries so "a" doesn't match every name
    const qTokens =
      rawTokens.length >= 2 ? rawTokens.filter((t) => t.length >= 2) : rawTokens;
    // Allow internal spaces/hyphens in CIN-like queries (e.g. "U63241 UP2023")
    const looksCinLike =
      Boolean(embeddedCin) ||
      (qCin.length >= 3 && /^[A-Z0-9\s-]+$/i.test(trimmed) && (/\d/.test(qCin) || qCin.length <= 10));
    const isLongSentence = qStripped.length > 40;

    const matchMap = new Map<string, SearchResultItem>();

    const upsert = (
      company: CompanyRecord,
      tier: MatchTier,
      score: number,
      reason: MatchReason,
      matchedOldName = false,
      matchedCin = false
    ) => {
      const existing = matchMap.get(company.id);
      if (
        !existing ||
        tier < existing.tier ||
        (tier === existing.tier && score < existing.score)
      ) {
        matchMap.set(company.id, {
          company,
          tier,
          score,
          reason,
          matchedOldName,
          matchedCin,
        });
      }
    };

    // Tier 1 (Exact / Prefix) & Tier 2 (Normalized Substring / All-Token)
    for (const company of companies) {
      // --- CIN checks (including embedded CIN inside pasted text) ---
      if (qCin.length >= 3 && company.cinNormalized) {
        if (company.cinNormalized === qCin) {
          upsert(company, 1, 0, 'Exact CIN match', false, true);
          continue;
        }
        if (looksCinLike && company.cinNormalized.startsWith(qCin)) {
          upsert(company, 1, 5, 'Matched CIN', false, true);
          continue;
        }
      }

      // --- Exact Normalized / Stripped Current Name ---
      if (qNorm && company.nameNormalized === qNorm) {
        upsert(company, 1, 8, 'Exact name match');
        continue;
      }
      if (qStripped && qStripped.length >= 2 && company.nameStripped === qStripped) {
        upsert(company, 1, 10, 'Exact name match');
        continue;
      }

      // --- Exact Normalized / Stripped Old Name ---
      if (
        company.oldNameNormalized &&
        ((qNorm && company.oldNameNormalized === qNorm) ||
          (qStripped && qStripped.length >= 2 && company.oldNameStripped === qStripped))
      ) {
        upsert(company, 1, 14, 'Matched old name', true, false);
        continue;
      }

      // --- Tier 2: Prefix / Substring on Current Name ---
      if (qNorm && company.nameNormalized.startsWith(qNorm)) {
        upsert(company, 2, 20, 'Matched name prefix');
      } else if (
        qStripped &&
        qStripped.length >= 2 &&
        company.nameStripped.startsWith(qStripped)
      ) {
        upsert(company, 2, 24, 'Matched name prefix');
      } else if (qNorm && qNorm.length >= 2 && company.nameNormalized.includes(qNorm)) {
        upsert(company, 2, 30, 'Matched company name');
      } else if (
        qStripped &&
        qStripped.length >= 2 &&
        company.nameStripped.includes(qStripped)
      ) {
        upsert(company, 2, 33, 'Matched company name');
      }

      // --- Tier 2: Prefix / Substring on Old Name (always checked so better old-name hit wins) ---
      if (company.oldNameNormalized) {
        if (
          (qNorm && qNorm.length >= 2 && company.oldNameNormalized.startsWith(qNorm)) ||
          (qStripped &&
            qStripped.length >= 2 &&
            company.oldNameStripped.startsWith(qStripped))
        ) {
          upsert(company, 2, 28, 'Matched old name', true, false);
        } else if (
          (qNorm && qNorm.length >= 2 && company.oldNameNormalized.includes(qNorm)) ||
          (qStripped && qStripped.length >= 2 && company.oldNameStripped.includes(qStripped))
        ) {
          upsert(company, 2, 38, 'Matched old name', true, false);
        }
      }

      // --- Tier 2: CIN Substring (3+ digits/alphanumeric if CIN-like, else 4+ with digit) ---
      if (
        company.cinNormalized &&
        ((qCin.length >= 3 && /\d/.test(qCin) && looksCinLike) ||
          (qCin.length >= 4 && /\d/.test(qCin))) &&
        company.cinNormalized.includes(qCin)
      ) {
        upsert(company, 2, 42, 'Matched CIN', false, true);
      }

      // --- Tier 2: Reverse-substring for long pasted sentences containing a full name ---
      if (isLongSentence && !matchMap.has(company.id)) {
        if (company.nameNormalized.length >= 8 && qNorm.includes(company.nameNormalized)) {
          upsert(company, 2, 29, 'Matched company name');
          continue;
        }
        if (company.nameStripped.length >= 6 && qStripped.includes(company.nameStripped)) {
          upsert(company, 2, 32, 'Matched company name');
          continue;
        }
        if (
          company.oldNameStripped.length >= 6 &&
          qStripped.includes(company.oldNameStripped)
        ) {
          upsert(company, 2, 36, 'Matched old name', true, false);
          continue;
        }
      }

      // --- Tier 2: Multi-token match (all meaningful words present, any order) ---
      if (qTokens.length >= 2 && !matchMap.has(company.id)) {
        const allInName = qTokens.every((t) => company.nameStripped.includes(t));
        if (allInName) {
          upsert(company, 2, 48, 'Matched company name');
          continue;
        }
        if (
          company.oldNameStripped &&
          qTokens.every((t) => company.oldNameStripped.includes(t))
        ) {
          upsert(company, 2, 52, 'Matched old name', true, false);
          continue;
        }
      }
    }

    // Tier 3: Un-diluted single-field fuzzy search via Fuse.js.
    // Skip name/old-name fuzzy scans when exact CIN, exact name, exact old name,
    // or a strong CIN prefix match already resolved (keeps latency sub-1ms).
    const matches = Array.from(matchMap.values());
    const hasExactTier1Match = matches.some(
      (item) =>
        item.reason === 'Exact CIN match' ||
        item.reason === 'Exact name match' ||
        (item.tier === 1 && item.reason === 'Matched old name') ||
        (looksCinLike && item.reason === 'Matched CIN')
    );
    const shouldRunFuzzy = !hasExactTier1Match && matchMap.size < 5;

    const fuzzySource = qStripped || qNorm || trimmed;
    const isQueryTruncatedForFuzzy = fuzzySource.length > MAX_FUZZY_QUERY_LENGTH;
    const fuzzyQuery = isQueryTruncatedForFuzzy
      ? fuzzySource.slice(0, MAX_FUZZY_QUERY_LENGTH).trim()
      : fuzzySource;

    if (shouldRunFuzzy && fuzzyQuery.length >= 2) {
      const nameHits = nameFuse.search(fuzzyQuery, { limit: MAX_FUZZY_RESULTS });
      for (const hit of nameHits) {
        if (matchMap.has(hit.item.id)) continue;
        const rawScore = hit.score ?? 1;
        if (rawScore > FUZZY_NAME_CUTOFF) continue;
        upsert(hit.item, 3, 60 + Math.round(rawScore * 40), 'Fuzzy match');
      }

      const oldNameHits = oldNameFuse.search(fuzzyQuery, { limit: MAX_FUZZY_RESULTS });
      for (const hit of oldNameHits) {
        if (matchMap.has(hit.item.id)) continue;
        const rawScore = hit.score ?? 1;
        if (rawScore > FUZZY_NAME_CUTOFF) continue;
        upsert(
          hit.item,
          3,
          62 + Math.round(rawScore * 40),
          'Fuzzy match (old name)',
          true,
          false
        );
      }

      if (matchMap.size < 3 && looksCinLike && qCin.length >= 4 && /\d/.test(qCin)) {
        const cinQuery = qCin.slice(0, 21);
        const cinHits = cinFuse.search(cinQuery, { limit: 20 });
        for (const hit of cinHits) {
          if (matchMap.has(hit.item.id)) continue;
          const rawScore = hit.score ?? 1;
          if (rawScore > FUZZY_CIN_CUTOFF) continue;
          upsert(hit.item, 3, 64 + Math.round(rawScore * 40), 'Fuzzy match (CIN)', false, true);
        }
      }
    }

    // Deterministic near-twin tie-breaker:
    // Tier -> Score -> Active status first -> Newer inc. year -> Higher capital -> CIN -> Name
    const ranked = Array.from(matchMap.values()).sort((a, b) => {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (a.score !== b.score) return a.score - b.score;

      const aActive = a.company.status.trim().toLowerCase() === 'active' ? 0 : 1;
      const bActive = b.company.status.trim().toLowerCase() === 'active' ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;

      const yearDiff =
        (Number(b.company.incorporationYear) || 0) -
        (Number(a.company.incorporationYear) || 0);
      if (yearDiff !== 0) return yearDiff;

      const capDiff =
        parseCapital(b.company.paidUpCapital) - parseCapital(a.company.paidUpCapital);
      if (capDiff !== 0) return capDiff;

      const nameDiff = a.company.name.localeCompare(b.company.name);
      if (nameDiff !== 0) return nameDiff;

      return a.company.cin.localeCompare(b.company.cin);
    });

    const filtered = applyFilters(ranked, filters);
    const end = typeof performance !== 'undefined' ? performance.now() : Date.now();

    return {
      results: filtered,
      totalCount: companies.length,
      unfilteredMatchCount: ranked.length,
      hiddenByFilterCount: ranked.length - filtered.length,
      durationMs: Math.max(0, end - start),
      hasActiveFilters,
      isQueryTruncatedForFuzzy,
    };
  }

  return { search };
}
