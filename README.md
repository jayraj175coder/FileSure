# FileSure Company Search

A fast, zero-login client-side search web app over FileSure's 600-company Indian corporate registry dataset (`company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, `paid_up_capital_inr`). Built with **React 19, Vite, TypeScript, Tailwind CSS v4, PapaParse, and Fuse.js** for CAs, corporate lawyers, and compliance teams to find entities accurately even with typos, abbreviations, former names, or partial CINs — and tell near-twin companies apart immediately.

## Live Demo

- **Live URL:** `https://<your-vercel-app>.vercel.app` *(replace with deployed Vercel link)*
- **GitHub Repo:** `https://github.com/jayraj175coder/FileSure`
- **Full AI Chats:** [`ai-chats/`](./ai-chats/) *(both unedited conversations — [Gemini planning chat](https://gemini.google.com/app/678f8c5d3ce2baab) + Antigravity build transcript)*

## How the Hybrid Search Pipeline Works

- **CSV Ingestion & Pre-Normalization (`src/data/loadCompanies.ts`, `src/data/normalize.ts`):** Parses `public/companies.csv` once on load via PapaParse, maps common header aliases, extracts incorporation years, and pre-computes lowercase punctuation-stripped names, suffix-stripped names (`Pvt.`, `Private`, `Ltd.`, `Limited`, `LLP`, `&`, etc.), and alphanumeric CIN keys.
- **Tier 1 — Exact & Prefix Match (`src/search/searchEngine.ts`):** Checks exact CIN, CIN prefix (for CIN-like queries), exact normalized/stripped current name, and exact former (`old_name`) match first so exact lookups stay deterministic and sub-millisecond.
- **Tier 2 — Normalized Substring & Multi-Token Match:** Matches prefixes/substrings against current names, former names, CIN substrings (4+ chars with digits), and order-independent multi-word token queries.
- **Tier 3 — Un-Diluted Fuzzy Fallback (Fuse.js):** Uses three separate single-key Fuse.js indexes (`nameStripped`, `oldNameStripped`, `cinNormalized`) to catch typos without multi-key score dilution, skips redundant fuzzy scans when exact Tier 1 hits resolve, and caps fuzzy input at 32 characters so 150–250+ character pasted strings stay fast.
- **Match Attribution & Post-Filter Check:** Every result carries its match reason (`Exact CIN match`, `Matched old name`, `Fuzzy match`, etc.), and State/Status filters run *after* ranking so the app can report `"X companies match your search in other states/statuses"` with a one-click **Clear filters** prompt.

## Features

- **Near-twin clarity:** Monospace CIN with one-click copy + toast, color-coded status badge, State, incorporation year, paid-up capital (`₹Cr` / `₹L`), lookalike count hints, and a one-click **Compare** side-by-side table view.
- **Inline `<mark>` match highlights:** Highlights matched text directly inside company names, former names, and CINs.
- **Pagination, sorting & filters:** Dynamic State dropdown, one-click Status pills with live counts, dismissible active filter chips, sorting (`Best match`, `Name A–Z`, `Newest`, `Oldest`, `Highest capital`), and numbered pagination (`12` / `24` / `48` per page).
- **Accessible & shareable:** Native `<dialog>` detail drawer showing every CSV column, `/` to focus search and `Esc` to clear, recent searches (`localStorage`), and URL query sync (`?q=&state=&status=&sort=&view=&page=&size=`).

## Run Locally

```bash
npm install
npm run dev
```

Then open `http://localhost:5173`.

## Verification & Build

```bash
npm run typecheck      # Strict TypeScript check
npm run verify:search  # 10 automated checks against public/companies.csv
npm run build          # Production build into dist/
```
