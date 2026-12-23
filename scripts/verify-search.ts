import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseCompaniesCsv } from '../src/data/loadCompanies.ts';
import { createSearchEngine } from '../src/search/searchEngine.ts';

const csvPath = path.resolve(process.cwd(), 'public/companies.csv');
const csvText = fs.readFileSync(csvPath, 'utf8');
const dataset = parseCompaniesCsv(csvText);
const engine = createSearchEngine(dataset.companies);

const noFilter = { state: '', status: '' };

console.log(
  `Loaded ${dataset.companies.length} companies (${dataset.states.length} states, ${dataset.statuses.length} statuses)`
);
assert.equal(dataset.companies.length, 600, 'Expected 600 companies in official CSV');
assert.ok(
  dataset.companies.every((c) => /^\d{4}$/.test(c.incorporationYear)),
  'Expected 4-digit incorporation year parsed from `incorporated` column'
);
assert.ok(
  dataset.companies.every((c) => c.paidUpCapital.length > 0),
  'Expected paid_up_capital_inr mapped for every row'
);

// 1. Exact Name Search
{
  const res = engine.search('Bluepeak Infra India Limited', noFilter);
  assert.equal(res.results[0]?.company.cin, 'U26441RJ1988PLC100137');
  assert.equal(res.results[0]?.reason, 'Exact name match');
  console.log(`PASS [Exact Name] #1=${res.results[0].company.name} (${res.results[0].reason}, ${res.durationMs.toFixed(2)}ms)`);
}

// 2. Misspelled Name (1-2 character typo)
{
  const res = engine.search('Bluepek Infra', noFilter);
  const top3 = res.results.slice(0, 3).map((r) => r.company.name);
  assert.ok(
    top3.some((n) => n.toLowerCase().includes('bluepeak infra')),
    `Expected Bluepeak Infra in top 3, got: ${top3}`
  );
  console.log(`PASS [Misspelled] Top 3=${top3.join(' | ')} (${res.results[0].reason}, ${res.durationMs.toFixed(2)}ms)`);
}

// 3. Old Name Search (abbreviation stripped: "Everline Foods" -> "Everline Foods Pvt Ltd")
{
  const res = engine.search('Everline Foods', noFilter);
  assert.equal(res.results[0]?.company.name, 'Quillon Agro India Private Limited');
  assert.equal(res.results[0]?.matchedOldName, true);
  assert.equal(res.results[0]?.reason, 'Matched old name');
  console.log(`PASS [Old Name] #1=${res.results[0].company.name} (old=${res.results[0].company.oldName}, ${res.durationMs.toFixed(2)}ms)`);
}

// 4. CIN Lookup (full & partial)
{
  const full = engine.search('U63241UP2023PTC100000', noFilter);
  assert.equal(full.results[0]?.company.cin, 'U63241UP2023PTC100000');
  assert.equal(full.results[0]?.reason, 'Exact CIN match');

  const partial = engine.search('U63241UP2023', noFilter);
  assert.equal(partial.results[0]?.company.cin, 'U63241UP2023PTC100000');
  assert.equal(partial.results[0]?.reason, 'Matched CIN');
  console.log(`PASS [CIN Lookup] full/partial #1=${partial.results[0].company.name} (${partial.durationMs.toFixed(2)}ms)`);
}

// 5. Parentheses / punctuation & suffix stripping ("Girnar Infra India" -> "Girnar Infra (India) Limited")
{
  const res = engine.search('Girnar Infra India', noFilter);
  assert.equal(res.results[0]?.company.name, 'Girnar Infra (India) Limited');
  console.log(`PASS [Punctuation/Suffix Strip] #1=${res.results[0].company.name} (${res.durationMs.toFixed(2)}ms)`);
}

// 6. Near-Twin Disambiguation (Chandika Textiles across UP/WB/KA/MH)
{
  const res = engine.search('Chandika Textiles', noFilter);
  const states = new Set(res.results.map((r) => r.company.state));
  const statuses = new Set(res.results.map((r) => r.company.status));
  assert.ok(res.results.length >= 4, `Expected >=4 Chandika Textiles entities, got ${res.results.length}`);
  assert.ok(states.size >= 4, 'Expected distinct states across Chandika Textiles cluster');
  assert.ok(statuses.size >= 2, 'Expected distinct statuses across Chandika Textiles cluster');
  console.log(`PASS [Near-Twins] ${res.results.length} Chandika Textiles entities across ${states.size} states, ${statuses.size} statuses`);
}

// 7. Same-State Near-Twin Disambiguation (Manthan Logistics in Telangana)
{
  const res = engine.search('Manthan Logistics', { state: 'Telangana', status: 'Active' });
  assert.equal(res.results.length, 2, 'Expected 2 active Manthan Logistics entities in Telangana');
  assert.notEqual(res.results[0].company.cin, res.results[1].company.cin);
  assert.notEqual(res.results[0].company.oldName, res.results[1].company.oldName);
  assert.notEqual(res.results[0].company.paidUpCapital, res.results[1].company.paidUpCapital);
  console.log(
    `PASS [Same-State Twins] 2 active Manthan Logistics in Telangana distinguishable by CIN, year, old name & capital`
  );
}

// 8. Hidden by Filters Fallback
{
  const res = engine.search('Everline Foods', { state: 'Maharashtra', status: '' });
  assert.equal(res.results.length, 0);
  assert.equal(res.hiddenByFilterCount, 1);
  console.log(`PASS [Hidden by Filters] shown=${res.results.length}, hidden=${res.hiddenByFilterCount}`);
}

// 9. True Zero
{
  const res = engine.search('xyzzyqwerty99999', noFilter);
  assert.equal(res.results.length, 0);
  assert.equal(res.hiddenByFilterCount, 0);
  console.log(`PASS [True Zero] shown=0, hidden=0 (${res.durationMs.toFixed(2)}ms)`);
}

// 10. Very Long Input (250+ chars) & Truncation Guard
{
  const longQuery = 'Chandika Textiles Private Limited '.repeat(8).trim();
  const res = engine.search(longQuery, noFilter);
  assert.equal(res.isQueryTruncatedForFuzzy, true);
  assert.ok(res.durationMs < 50, `Expected fast response for long input, got ${res.durationMs}ms`);
  console.log(`PASS [Long Input] len=${longQuery.length}, truncatedForFuzzy=${res.isQueryTruncatedForFuzzy}, time=${res.durationMs.toFixed(2)}ms`);
}

// 11. Audit Regression: Near-twin tie-breaker puts Active before Strike Off
{
  const res = engine.search('Chandika Textiles Private Limited', noFilter);
  assert.equal(res.results[0]?.company.status, 'Active');
  console.log(`PASS [Active First Tie-Break] #1=${res.results[0].company.name} (${res.results[0].company.state}, ${res.results[0].company.status})`);
}

// 12. Audit Regression: Partial CIN with internal space stays Tier 1
{
  const res = engine.search('U63241 UP2023', noFilter);
  assert.equal(res.results[0]?.company.cin, 'U63241UP2023PTC100000');
  assert.equal(res.results[0]?.tier, 1);
  console.log(`PASS [Spaced CIN Prefix] #1=${res.results[0].company.cin} (tier=${res.results[0].tier})`);
}

// 13. Audit Regression: Embedded CIN inside a noisy pasted sentence
{
  const res = engine.search('Please verify compliance status for CIN: U63241UP2023PTC100000 before tomorrow call', noFilter);
  assert.equal(res.results[0]?.company.cin, 'U63241UP2023PTC100000');
  assert.equal(res.results[0]?.reason, 'Exact CIN match');
  console.log(`PASS [Embedded CIN in Sentence] #1=${res.results[0].company.cin} (${res.results[0].reason})`);
}

// 14. Audit Regression: Embedded company name inside a 150-char pasted sentence
{
  const noisy =
    'Please check active filing compliance and director records for Bluepeak Infra India Limited before the statutory audit review call tomorrow morning please';
  const res = engine.search(noisy, noFilter);
  assert.equal(res.results[0]?.company.cin, 'U26441RJ1988PLC100137');
  console.log(`PASS [Embedded Name in 150-char Sentence] len=${noisy.length}, #1=${res.results[0].company.name}`);
}

console.log('\nAll 14 official-dataset verification checks passed!');
