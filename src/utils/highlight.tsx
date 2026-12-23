import type { ReactNode } from 'react';
import { stripLegalSuffixes } from '../data/normalize.ts';

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Safely splits text into React nodes wrapping matched query tokens or
 * exact substrings inside <mark> elements (never uses dangerouslySetInnerHTML).
 */
export function highlightMatches(
  text: string,
  query: string,
  variant: 'name' | 'old' | 'cin' = 'name'
): ReactNode {
  const trimmed = query.trim();
  if (!text || !trimmed) return text;

  const markClass =
    variant === 'old'
      ? 'rounded-[3px] bg-amber-200/80 px-0.5 font-semibold text-amber-950'
      : variant === 'cin'
      ? 'rounded-[3px] bg-sky-200/80 px-0.5 font-semibold text-sky-950'
      : 'rounded-[3px] bg-indigo-100 px-0.5 font-semibold text-indigo-950';

  let terms: string[] = [];

  if (variant === 'cin') {
    const cleanCinQuery = trimmed.replace(/[^a-zA-Z0-9]/g, '');
    if (cleanCinQuery.length >= 2) {
      terms = [cleanCinQuery];
    }
  } else {
    const stripped = stripLegalSuffixes(trimmed);
    const tokenSet = new Set<string>();

    // Prefer exact full query first, then individual meaningful tokens (>= 2 chars)
    if (trimmed.length >= 2 && trimmed.length <= 48) {
      tokenSet.add(trimmed);
    }
    for (const part of stripped.split(/\s+/)) {
      if (part.length >= 2) {
        tokenSet.add(part);
        // Also add a short prefix for minor ending typos (e.g. "Bluepek" -> "Bluepe")
        if (part.length >= 5) {
          tokenSet.add(part.slice(0, part.length - 1));
        }
      }
    }
    // Sort longest first so multi-word or full tokens win over shorter prefixes
    terms = Array.from(tokenSet).sort((a, b) => b.length - a.length);
  }

  if (terms.length === 0) return text;

  // Build a safe combined regex (limit number of terms for speed)
  const limited = terms.slice(0, 10).map(escapeRegExp);
  const regex = new RegExp(`(${limited.join('|')})`, 'gi');

  const parts = text.split(regex);
  if (parts.length <= 1) return text;

  // Track lowercase terms for exact match test (avoid stateful regex.test)
  return parts.map((part, index) => {
    const isMatch = index % 2 === 1;
    if (!isMatch) return part;
    return (
      <mark key={`${index}-${part}`} className={markClass}>
        {part}
      </mark>
    );
  });
}
