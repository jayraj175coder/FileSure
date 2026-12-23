# Task Breakdown Request (Gemini Planning Chat)

- **Original Share Link:** https://gemini.google.com/app/678f8c5d3ce2baab
- **Role in Project:** Initial assignment breakdown, build order, architecture & search pipeline design, approach comparison, PRD drafting, audit prompt planning, and live-round prep.
- **Note:** Transcribed verbatim from the 16-page exported PDF provided by the author.

---

## 1. User prompt

for this task go throgh this task i need to make stuff for this simply explain what i need to do first ;

## Response

It looks like you forgot to paste or attach the task! Go ahead and share the instructions, prompt, or file here, and I'll break it down into simple steps and tell you what to tackle first.

---

## 2. User prompt

Skip to content Careers About FileSurefilesure.in Take-home project Company search Send it by Saturday, 26 December at 11:59 pm India time 3 days left What to send 1. 1Live page 2. 2GitHub repository 3. 3AI chats 4. 4Video Send my project Questions? Reply to the project email and our team will help. 1 The project2 Send your work Company search Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours. FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available. Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it. There is one task. It takes about 3 hours. Send everything from the Send your work tab by Saturday, 26 December at 11:59 pm India time. The task: build a company search People rarely type a company's name the way it's registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should: - Find companies by name, old name or company number, even with a spelling mistake - Show enough to tell two similar companies apart - Filter by state and status - Make it clear when nothing matches, and what to try next Download the company list (CSV) Then put the page online on any free host (GitHub Pages, Vercel, Netlify, ...). Design counts as much as the code. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge: - How clear and pleasant it is to use, the first time, with no instructions - Layout, typography, spacing and colour - How it looks and works on a phone as well as on a laptop - What it shows when the input is empty, wrong, or very long What to send 1. Live link to the page. It must open for anyone, without signing in. 2. Code repository. A public GitHub link, with all your code pushed. 3. Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats. For Claude Code, Cursor or another editor, export the chat history, put the files in your repository and link to that folder. 4. A video, 10 minutes or less, with your screen, face and voice. Show the page working, explain one design decision you are proud of, walk through the code, and show at least one place the AI got something wrong and how you caught it. Without the AI chats and the video, the project is not reviewed. The next round: live, with your AI tools If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it. What we look at - Does it work? We'll search for misspelt names, old names and near-twins. - Is it well designed? Would a first-time visitor understand it and enjoy it? - How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer. - Do you understand what you built? Can you explain it simply? Send my project Instant access to business intelligence Careers - Open positions - Why FileSure - Write to us FileSure - filesure.in - About - Meet our team Legal - Hiring privacy - Terms © 2026 FileSure India Private Limited. All rights reserved. CIN: U62013MH2023PTC411571

## Response

You have a very clear, straightforward take-home assignment from **FileSure**, due **Saturday, December 26, 2026 at 11:59 PM IST** (about 3 days left).

The core goal is to build a **fast, clean, production-grade Company Search web page** over their CSV of **600 made-up companies**—designed as if it were going live on filesure.in tomorrow for CAs, lawyers, and business owners.

### What You Need to Do First (Right Now)

1. **Download the CSV** from the task page ("Download the company list (CSV)") and inspect its columns (name, old name, CIN/company number, state, status, etc.) so you know the exact data you're working with.
2. **Start a fresh AI chat/session** (Claude, ChatGPT, Cursor, etc.) specifically for this project and **do not delete or edit it**—they require your *full, unedited AI chat history* to review your submission.
3. **Create a public GitHub repository** under jayraj175coder (e.g., filesure-company-search) and scaffold a lightweight React + Vite + Tailwind app (you can deploy straight to **Vercel** or **GitHub Pages** for free).

### What Your App Must Do

- **Fuzzy & Multi-Field Search:** Search across **current name, old name, and company number (CIN)**, handling **typos/misspellings** gracefully (a library like Fuse.js works great client-side for 600 rows).
- **Disambiguate Near-Twins:** Show enough metadata on each result card/row (e.g., CIN, state, status, old name if matched) so a user can immediately tell two similarly named companies apart.
- **Filters:** Filter results by **State** and **Status** (and combine them smoothly with the search query).
- **Edge Cases & States:** Handle **empty search, no matches** (with helpful suggestions on what to try next), **wrong/gibberish input**, and **very long input** cleanly.
- **Polish & Responsiveness:** Clean typography, spacing, and color palette tailored to a serious B2B/legal-finance audience (CAs & lawyers). Must work smoothly on both **desktop and mobile**.

### All 4 Required Deliverables (Do Not Miss #3 or #4)

Without **both the AI chats and the video**, your project **will not be reviewed**:

| # | Deliverable | Requirement |
| :--- | :--- | :--- |
| 1 | **Live Link** | Publicly accessible URL (Vercel / Netlify / GitHub Pages), no login required. |
| 2 | **GitHub Repo** | Public repository with all your code pushed. |
| 3 | **Full AI Chats** | Unedited history of every AI conversation used. Share chat links (Claude/ChatGPT) or export editor chats (Cursor/Claude Code) into a folder in your repo and link to it. |
| 4 | **Demo Video (≤ 10 min)** | Screen + face + voice covering: (1) live app working, (2) one design decision you're proud of, (3) a quick code walkthrough, and (4) **at least one place the AI got something wrong and how you caught/fixed it.** |

**Next Step Hint:** As you build with AI, actively test edge cases (misspelled names, old names, near-twin companies) and **take note of any bug or bad suggestion the AI gives you**—you'll need to show that exact moment in your video.

---

## 3. User prompt

for this what i need to build firs

## Response

To build this efficiently in ~3 hours, follow this exact build order:

### 1. Project Setup & Data (First 20 mins)
- Create a **React + Vite + Tailwind CSS** app and push an empty starter commit to a public GitHub repo under jayraj175coder (e.g., filesure-company-search).
- Install **papaparse** (to parse the CSV cleanly) and **fuse.js** (for fast client-side fuzzy search over 600 rows).
- Put the downloaded CSV in your public/ folder (or convert it to a clean JSON file) and **verify every column name** (name, old_name, cin, state, status, etc.) so your app reads the real data accurately.

### 2. Core Search Logic (Next 45 mins)
Build the search and filter engine *before* styling the UI:
- Configure **Fuse.js** to search across **current name** (highest weight), **old name**, and **company number / CIN** (exact/substring match prioritized for CINs).
- Tune the threshold (usually around 0.3–0.4) so typos match well without returning random noise.
- Add combined **State** and **Status** dropdown/chip filters that work alongside the search query.
- Test it quickly with:
  - A misspelled company name
  - An old name
  - Two similar ("near-twin") company names
  - A partial or full CIN

### 3. Clean UI & Disambiguation (Next 60 mins)
Design it like a crisp, trustworthy B2B tool for CAs and lawyers (similar to filesure.in—clean white/slate background, sharp typography, subtle borders, restrained accent color):
- **Prominent Search Bar** at the top with a clear button (×), keyboard shortcut hint, and live results as you type.
- **Filter Bar** right below for **State**, **Status**, and a result count (e.g., "Showing 4 of 600 companies").
- **Result Cards / Rows** designed to tell near-twins apart at a glance:
  - Current Name (bold)
  - Status Badge (color-coded: Active, Strike Off, etc.)
  - CIN / Company Number (monospace font so it's easy to scan)
  - State & Registration Year (if in CSV)
  - "Formerly known as..." tag *only* when a company has an old name (especially highlighted when the user matched via the old name).

### 4. Edge Cases & Mobile Polish (Next 30 mins)
Make sure nothing breaks or looks awkward on these 4 states:
- **Empty search:** Show a helpful default state (e.g., quick sample searches/chips users can click to try, or the first few records clearly labeled).
- **No matches:** Clear message saying no companies matched + actionable suggestions (*"Try removing filters, checking the CIN, or searching fewer words"* + a "Clear all" button).
- **Very long input:** Truncate or wrap cleanly so it doesn't break the layout on mobile or desktop.
- **Mobile view:** Stack filters and cards neatly with generous tap targets.

### 5. Deploy & Wrap Up (Last 25 mins)
- Deploy to **Vercel** (connected to your GitHub repo) and test the live URL in an incognito window.
- Make sure your **full, unedited AI chat links/exports** are saved.
- Record your **≤ 10-minute video** (screen + face + voice) covering the working app, one design decision, a quick code walkthrough, and **one real mistake the AI made that you caught and fixed.**

Start with **Step 1**—once you download the CSV and look at its column headers, feel free to paste the first 3–5 rows here and I can help you write the exact Fuse.js configuration.

---

## 4. User prompt

first make architecutee and pipeline for this

## Response

Here is a clean, lightweight **Architecture & Search Pipeline** designed specifically for a **600-company client-side app** (fast, zero backend needed, easy to explain in your 10-minute video, and easy to modify live in the 30-minute interview).

### 1. High-Level Architecture (100% Client-Side)

Because there are only **600 rows**, fetching from a backend adds unnecessary latency and deployment complexity. Everything runs directly in the browser in under ~5ms per keystroke.

- **Data Layer (public/companies.csv → src/data/loadCompanies.ts):**
  - Parses the CSV once on app load using **PapaParse** (or pre-converted JSON at build time).
  - Normalizes fields (trims whitespace, lowercases search copies, strips punctuation like Pvt., Ltd., LLP into a secondary normalized string if helpful) and stores clean Company[] objects in memory.
- **Search & Filter Engine (src/search/searchEngine.ts):**
  - **Hybrid matcher** combining exact/prefix CIN matching with **Fuse.js** fuzzy matching for company names and old names.
  - State & Status filter layer applied right after (or combined with) search ranking.
- **State Management (React useState / useMemo in App.tsx):**
  - Holds query, selectedState, selectedStatus, and selectedCompany (for a detail drawer/modal if you include one).
  - Computes results synchronously via useMemo so filtering and typing feel instant.
- **UI Layer (src/components/):**
  - SearchHeader (search input, clear button, quick example chips)
  - FilterBar (State dropdown, Status dropdown, result count, "Reset filters")
  - ResultList & CompanyCard (displays name, status badge, monospace CIN, state, and "Formerly: ..." match indicator)
  - EmptyState (handles both *initial empty query* and *zero matches with suggestions*)
- **Deployment:**
  - GitHub repo (jayraj175coder/filesure-company-search) → auto-deployed to **Vercel**.

### 2. The Search & Ranking Pipeline

Every time the user types or changes a filter, the input flows through this 6-step pipeline:

1. **Input Sanitization & Guardrails:**
   - Trim leading/trailing spaces and collapse multiple spaces.
   - Cap effective processing length (e.g., handle 100+ character pastes gracefully without breaking UI or slowing down Fuse.js).
2. **Pre-Filter (State & Status):**
   - Narrow the 600 companies down by the selected state and status dropdowns (if active).
3. **Empty Query Branch:**
   - If the trimmed query is empty, return the filtered list sorted alphabetically (or show a clean initial overview + clickable sample searches like a misspelled name, an old name, and a CIN).
4. **Query Classification & Hybrid Matching:**
   - **CIN / Company Number Check:** If the input looks like a CIN or contains digits/uppercase patterns (e.g., U62013MH...), prioritize **exact or substring match** on the cin field first so typos in numbers don't pull random fuzzy junk.
   - **Fuzzy Multi-Field Search (Fuse.js):** Run weighted fuzzy search over:
     - `name` (highest weight, e.g., 0.6)
     - `old_name` / former names (medium-high weight, e.g., 0.4)
     - `cin` (lower fuzzy weight as fallback, e.g., 0.2)
   - Use `includeMatches: true` in Fuse.js so you know **which field matched** (current name vs. old name vs. CIN).
5. **Disambiguation Enrichment:**
   - Attach a matchReason tag to each result (e.g., Matched old name, Matched CIN, Fuzzy match). This lets your UI immediately highlight *why* a company appeared and helps CAs/lawyers distinguish near-twins.
6. **Zero-Match Fallback:**
   - If results.length === 0, return helpful state metadata:
     - Did active **filters** hide a match? (If a match exists *without* State/Status filters, explicitly tell the user: *"2 companies match your search in other states/statuses"* with a 1-click **"Clear filters"** button!)
     - Otherwise, suggest checking spelling, trying fewer words, or searching by CIN.

### 3. Recommended Folder Structure

```text
filesure-company-search/
├── public/
│   └── companies.csv            # Original CSV from FileSure
├── src/
│   ├── types/
│   │   └── company.ts           # Company & SearchResult TypeScript interfaces
│   ├── data/
│   │   └── loadCompanies.ts     # CSV parser + normalization
│   ├── search/
│   │   └── searchEngine.ts      # Fuse.js setup + hybrid CIN/filter pipeline
│   ├── components/
│   │   ├── SearchBar.tsx        # Input, clear button, keyboard shortcut (/)
│   │   ├── FilterBar.tsx        # State & Status dropdowns, count badge
│   │   ├── CompanyCard.tsx      # Near-twin friendly card with match badge
│   │   └── EmptyState.tsx       # Zero-match guidance & "matches exist in other filters"
│   ├── App.tsx                  # Wires state + pipeline + layout
│   └── main.tsx
├── ai-chats/                    # (Optional) Exported AI chat history if using Cursor/Claude Code
└── README.md                    # Brief overview + live link + how search works
```

### Why This Pipeline Stands Out in Review
- **The "hidden by filters" check (Step 6)** is a great **design decision to highlight in your video**—when a user searches correctly but has the wrong State selected, showing *"Found 1 match in Maharashtra — Clear filters to view"* feels genuinely like a production filesure.in feature.
- **The includeMatches badge** solves the "old name" requirement clearly without cluttering cards for companies that never changed their name.

Once you open the CSV and see the exact column names, paste the first 2–3 lines here and I can give you the exact TypeScript interfaces and searchEngine.ts code.

---

## 5. User prompt

for this suggest diffrent approaches of this

## Response

Here are **4 different approaches** you can take to build the **FileSure Company Search**, ranging from a fast, clean client-side MVP to more sophisticated search engineering.

Because you have about **3 hours** and need to walk through the code and modify it live in the next round, choosing the right approach comes down to **accuracy on typos/near-twins vs. code simplicity**.

### Quick Comparison

| Approach | Core Tech | Typo Handling | Best For | Trade-off |
| :--- | :--- | :--- | :--- | :--- |
| **1. Client-Side Fuzzy Search** *(Recommended)* | React + Fuse.js | Good (configurable threshold) | Hitting the 3-hour mark with a clean, explainable app | May need light tuning for short abbreviations (Pvt, Ltd) |
| **2. Hybrid Exact + Normalized + Fuzzy** | React + Custom Scorer + Fuse.js | Very Good (handles CINs, old names, legal suffixes) | Standing out in review on near-twins & edge cases | Slightly more code (~60 lines) to explain |
| **3. Client-Side Full-Text Index** | React + MiniSearch | Excellent (prefix + fuzzy + field boosting) | Instant "search-as-you-type" feel | Slightly less familiar than Fuse.js if modifying live |
| **4. Lightweight Backend API** | FastAPI / Express + SQLite FTS5 | Good | Showing full-stack skills | **Overkill for 600 rows**—adds hosting/latency risk |

### Approach 1: Pure Client-Side Fuzzy Search (Fuse.js)
Load the CSV once in the browser and let Fuse.js handle all searching.
- **How it works:** Parse companies.csv with papaparse, feed the 600 objects into new Fuse(companies, options) with weighted keys (name, old_name, cin), and filter the output by state and status.
- **Why it's great:** Fastest to build, zero extra infrastructure, easy to read and change live in your 30-minute interview.
- **Watch out for:** Default Fuse.js treats U62013MH... (a CIN) like a normal word, so a 1-digit typo in a CIN can pull unrelated companies unless you handle CIN matching carefully.

### Approach 2: Hybrid Pipeline (Exact/Prefix CIN + Normalized Name + Fuzzy) — *Best Balance*
*My top pick for FileSure—still 100% client-side, but noticeably smarter on Indian company data.*
- **How it works:**
  1. **Normalize company suffixes:** Before scoring, strip noise words like Private Limited, Pvt Ltd, LLP, &, . into a secondary searchable field so "Acme Tech" matches "Acme Technologies Pvt. Ltd." cleanly.
  2. **Priority scoring tiers:**
     - **Tier 1:** Exact or prefix match on cin (or exact normalized name)
     - **Tier 2:** Substring match on name or old_name
     - **Tier 3:** Weighted fuzzy match via Fuse.js (catches spelling mistakes)
  3. **Match explanation:** Tag each result with *why* it matched (Matched old name, Matched CIN, Fuzzy match).
- **Why it's great:** Directly solves every requirement in FileSure's prompt (misspelled names, old names, near-twins) and gives you a sharp **design/engineering decision to highlight in your 10-minute video**.

### Approach 3: Client-Side Inverted Index (MiniSearch)
Use a tiny search-engine library instead of Fuse.js.
- **How it works:** MiniSearch builds an inverted index in memory over the 600 rows (~2ms) and natively supports **prefix search** ("rel" → "Reliance"), **fuzzy search** (edit distance), **field boosting** (name: 3, old_name: 2, cin: 4), and **auto-suggestions**.
- **Why it's great:** Often feels snappier and more predictable than Fuse.js on multi-word queries where users flip word order (e.g., "Mumbai Logistics" vs. "Logistics Mumbai").
- **Watch out for:** Slightly stricter API than Fuse.js when you need to highlight exact matched characters inside a string.

### Approach 4: Backend Search API (Node/Express or Python/FastAPI)
Put the CSV in a backend database and query it over HTTP.
- **How it works:** Load the 600 rows into SQLite (FTS5) or an in-memory backend index, expose GET /api/search?q=...&state=...&status=..., and connect your React frontend to it.
- **Why to usually skip it here:** For 600 static rows, a backend adds free-tier cold starts (which can feel broken when reviewers open your link), extra deployment steps (Render + Vercel instead of just Vercel), and unnecessary complexity for a 3-hour task. Only pick this if you specifically want to showcase backend architecture—and if you do, explain *why* in your video (e.g., *"built to scale to millions of MCA records"*).

### Which Should You Pick?
Go with **Approach 2 (Hybrid Pipeline on React + Vite + Tailwind + Vercel)**. It stays lightweight and fast like Approach 1, requires no backend, and handles the tricky real-world cases CAs and lawyers run into (near-twins, old names, CIN lookups, legal suffixes). It also gives you a clear, concrete story to tell in your video—and if the AI tries to rely *only* on raw Fuse.js defaults and gets a near-twin or CIN search wrong, that's a great real bug to show how you caught and fixed it.

---

## 6. User prompt

provide prd for this

## Response: Product Requirements Document (PRD): FileSure Company Search

**Project:** FileSure Take-Home Assignment — Company Search
**Owner:** Jayraj Sanjay Sanas (jayraj175coder)
**Deadline:** Saturday, December 26, 2026, 11:59 PM IST
**Target Audience:** Chartered Accountants (CAs), corporate lawyers, compliance officers, and business owners
**Stack:** React, Vite, TypeScript, Tailwind CSS, PapaParse, Fuse.js (hosted on Vercel)

### 1. Problem Statement & Goals
Users searching Indian corporate registries rarely type a company's exact legal name. They make spelling mistakes, use abbreviations (Pvt Ltd vs Private Limited), remember only a company's former name, or search by a partial/full CIN.

**Goal:** Build a fast, responsive, zero-login client-side search web app over FileSure's dataset of **600 made-up companies** that finds the right company anyway, clearly distinguishes near-twin entities, and looks ready to ship on filesure.in.

**Non-Goals**
- No backend database, authentication, or paid APIs (unnecessary for 600 static rows).
- No editing, adding, or deleting company records.

### 2. Functional Requirements

#### FR-1: Hybrid Search Engine
The search must run client-side (targeting sub-10ms response per keystroke) using a tiered matching strategy:
1. **Tier 1 (Exact / Prefix):** Exact or prefix matches on **CIN / Company Number** and exact normalized current names.
2. **Tier 2 (Normalized Substring):** Matches against current name and old name after stripping punctuation and common legal suffixes (Pvt., Private, Ltd., Limited, LLP, &).
3. **Tier 3 (Fuzzy Match):** Weighted fuzzy search via Fuse.js across name, old_name, and cin to catch typos and spelling mistakes.
- **Match Attribution:** Tag each result with *why* it matched (e.g., Matched old name, Matched CIN, Fuzzy match).

#### FR-2: Disambiguation for Near-Twins
Every result card/row must display enough structured metadata to tell two similarly named companies apart immediately:
- **Current Legal Name** (prominent, bold)
- **Status Badge** (color-coded: e.g., Active, Strike Off, Under Liquidation)
- **CIN / Company Number** (monospace font for quick visual comparison)
- **State / ROC Location & Incorporation Year** (if present in the CSV)
- **Old Name Indicator:** Show "Formerly known as: [old name]" whenever a company has a former name—highlighted clearly if the search matched on it.

#### FR-3: Multi-Facet Filtering
- **State Filter:** Dropdown populated dynamically from unique states in the CSV.
- **Status Filter:** Dropdown or pill selector populated dynamically from unique statuses in the CSV.
- **Combined Logic:** Filters work seamlessly alongside the live search query.
- **Result Counter:** Show exact count (e.g., "Showing 4 of 600 companies").
- **One-Click Reset:** Provide a "Reset filters" action whenever any filter is active.

#### FR-4: Edge Cases & Graceful States
| State | Expected Behavior |
| :--- | :--- |
| **Empty Search** | Show a clean initial view with clickable **sample query chips** (e.g., a misspelled name, an old name, a CIN) so a first-time visitor understands what the tool can do without reading instructions. |
| **No Matches (Hidden by Filters)** | Check if matches exist without active State/Status filters. If so, display: *"X companies match your search in other states/statuses"* with a **Clear filters** button. |
| **No Matches (True Zero)** | Clear message explaining nothing matched + concrete suggestions (*check the spelling, try fewer words, search by CIN*). |
| **Very Long Input** | Gracefully wrap or truncate pasted 100+ character strings in the UI without horizontal overflow or search lag. |

#### FR-5: Optional High-Value Polish
- **Keyboard Navigation:** Press `/` to focus the search bar; `Esc` to clear.
- **Copy CIN Button:** One-click copy icon next to the CIN (highly practical for CAs and lawyers).
- **Detail Drawer/Modal:** Clicking a company opens a clean side panel or modal showing all available CSV columns.

### 3. UI / UX & Design Standards
- **Tone & Visual Identity:** Trustworthy B2B fintech/legal aesthetic aligned with filesure.in—neutral slate/white canvas, crisp borders, restrained primary accent color (e.g., deep indigo or blue), high-contrast typography.
- **Responsiveness:** Seamless layout across desktop (1280px+) and mobile (375px+). Filters stack cleanly on small screens; touch targets are at least 40px tall.
- **Zero-Instruction Usability:** A first-time visitor should immediately see the search bar, understand what fields are searchable via placeholder text (*"Search by company name, old name, or CIN..."*), and start typing.

### 4. Technical Architecture

```text
public/companies.csv
   │
   ▼  (PapaParse on load)
src/data/loadCompanies.ts    ──► Normalizes fields & builds suffix-stripped search strings
   │
   ▼  (useMemo on query/filter change)
src/search/searchEngine.ts   ──► Tiered Hybrid Matcher (CIN Prefix → Normalized → Fuse.js)
   │                             + State/Status Filter + "Hidden by Filter" Fallback Check
   ▼
React UI Components
├── SearchBar.tsx            (Input, clear button, `/` shortcut, sample chips)
├── FilterBar.tsx            (State dropdown, Status dropdown, result count, reset)
├── CompanyCard.tsx          (Near-twin friendly card with match badge & copy CIN)
└── EmptyState.tsx           (Initial state, hidden-by-filter prompt, zero-match guide)
```

### 5. Verification & Acceptance Criteria
Before deploying, manually test and verify against the downloaded CSV:
- [ ] **Exact Name Search:** Returns the exact company at position #1.
- [ ] **Misspelled Name:** A 1–2 character typo still ranks the target company near the top.
- [ ] **Old Name Search:** Searching a company's previous name returns it and visibly displays the "Formerly known as" badge.
- [ ] **CIN Lookup:** Full or partial CIN returns the exact matching entity at position #1.
- [ ] **Near-Twin Disambiguation:** Two similarly named companies are clearly distinguishable by CIN, State, and Status.
- [ ] **Filter Interaction:** Selecting a State/Status narrows results accurately; searching a valid company under the wrong filter triggers the "hidden by filters" prompt.
- [ ] **Long Input & Mobile:** Pasting a 200-character string and viewing on a 375px mobile screen cause zero layout breaks.

### 6. Submission Deliverables Checklist
| # | Deliverable | Criteria |
| :--- | :--- | :--- |
| 1 | **Live URL** | Deployed to Vercel (or GitHub Pages/Netlify); opens publicly without sign-in. |
| 2 | **GitHub Repository** | Public repo (jayraj175coder/filesure-company-search) with clean modular code and a brief README.md. |
| 3 | **Full AI Chats** | Unedited links/exports of every AI conversation used for the task (placed in an ai-chats/ folder in the repo if using an editor like Cursor/Claude Code). |
| 4 | **Demo Video (≤ 10 min)** | Screen + face + voice covering: (1) live app demo, (2) one design decision you're proud of (e.g., *hidden-by-filters check* or *near-twin match badges*), (3) quick code walkthrough, and (4) **one real mistake the AI made and how you caught/fixed it.** |

---

## 7. User prompt

for going via approach 2 what benefits i get

## Response

Going with **Approach 2 (Hybrid Pipeline: Exact/Prefix CIN + Normalized Name + Fuzzy Fuse.js)** gives you several clear advantages specifically tailored to how FileSure will grade both your **app** and your **video/interview**:

### 1. Better Accuracy on Real-World Indian Company Data
- **No noisy CIN matches:** Default fuzzy libraries treat a CIN (U62013MH2023PTC411571) like a regular word. With Tier 1 exact/prefix matching, typing a partial CIN reliably brings the exact company to #1 instead of pulling random companies that share a few digits.
- **Handles legal suffix mismatches:** Normalizing strings by stripping Pvt., Private, Ltd., Limited, and LLP means searching "Apex Logistics" finds "Apex Logistics Private Limited" without penalty—something pure fuzzy search often ranks lower.

### 2. Stronger "Near-Twin" Disambiguation & Match Transparency
- Because your pipeline separates *which tier/field matched*, you can show a clean badge on each result card (e.g., Matched old name, Matched CIN, Fuzzy match).
- For CAs and lawyers looking at two nearly identical companies, seeing *why* a result appeared builds immediate trust and directly fulfills FileSure's requirement to **"show enough to tell two similar companies apart."**

### 3. Built-In "AI Story" for Your 10-Minute Video
- FileSure explicitly asks you to show **one place the AI got something wrong and how you caught it.**
- Most AI tools default to a basic Fuse.js wrapper (Approach 1). When you test it and notice it struggles with a CIN typo, near-twin ranking, or legal suffixes, upgrading to this hybrid pipeline gives you a concrete, engineering-focused bug-and-fix story that stands out.

### 4. Fast, Simple, and Easy to Edit Live
- Unlike Approach 4 (a backend API), Approach 2 stays **100% client-side**—no cold starts, no extra hosting, and instant sub-10ms responses on 600 rows.
- Because the scoring tiers are just ~50–60 lines of clean TypeScript in src/search/searchEngine.ts, it is very easy to walk through in your video and tweak live during the **30-minute interview** (for example, if they ask you to boost a new column or change how rankings behave).

### 5. Clean Edge-Case Handling
- Your pre-filter and fallback logic makes it straightforward to detect **"matches hidden by active filters"** (e.g., *"Found 1 match in Maharashtra — Clear filters to view"*), which is a sharp UX detail that feels ready to ship on filesure.in.

---

## 8. User prompt

i built this all now what i prompt correcly so they lookesd

## Response

If you've already built the app, the next step is making sure your **UI, edge cases, and AI chat history** look sharp for the FileSure reviewers. Since they read your **unedited AI chats** to see *how* you steer AI (not just your first prompt), running a few crisp **audit & polish prompts** now serves two purposes: it catches real bugs and shows strong engineering judgment in your chat log.

Here are the best prompts to run right now (in Cursor, Claude, or ChatGPT):

### 1. Edge-Case & Search Audit Prompt
> "Audit my searchEngine.ts and test it mentally against 5 tricky cases: (1) a 2-character typo in a company name, (2) a partial CIN with digits, (3) an old/former name, (4) two near-twin companies with almost identical names, and (5) a 150-character pasted string. Point out any weakness in my ranking or normalization, and suggest minimal, clean fixes."

### 2. Design & Polish Prompt (B2B filesure.in Feel)
> "Review my UI components as if this page is going live on filesure.in tomorrow for CAs and lawyers. Check layout, typography, spacing, contrast, and mobile view (375px width). Identify anything that looks cluttered or unfinished, and give me specific Tailwind fixes to make near-twin company cards easier to scan."

### 3. Empty, Error & Filter-Fallback Check
> "Check what my app renders when: (a) the search bar is empty, (b) nothing matches at all, and (c) a valid company matches the search but is hidden by the active State or Status filter. Make sure each state clearly explains what happened and gives the user a one-click next step (like 'Clear filters' or sample searches)."

### 4. Pre-Submission Code Cleanup & README Prompt
> "Do a quick final pass over my repo: flag any unused code, console logs, or hardcoded values, and write a concise README.md with: what the app does, how the hybrid search pipeline works (in 4–5 bullet points), the live link placeholder, and how to run it locally."

### Quick Tip for Your Video
While running Prompt #1 and #2, **watch closely for any bug or over-engineered suggestion the AI gives you.** Note down that exact moment—showing "AI did X → I caught it → I fixed it by doing Y" is one of the required parts of your 10-minute video.

---

## 9. User prompt

here what probable live ins modification interviewer try to given and correct explaination samples 1-2

## Response

In the **30-minute live round**, FileSure typically asks for a small, practical modification to your own app to see if you **actually understand your code** and how cleanly you **steer your AI tool** under light time pressure.

### Probable Live Modifications They Might Ask
1. **Ranking / Search Behavior:** *"Boost exact old-name matches above fuzzy current-name matches,"* or *"Make search ignore `&` vs `and`,"* or *"Tighten the fuzzy threshold so gibberish stops returning matches."*
2. **New Filter or Sort Option:** *"Add a sort dropdown (A–Z, newest incorporation year),"* or *"Add a quick toggle chip for 'Active companies only'."*
3. **UI / Disambiguation Tweak:** *"Highlight the exact matching characters inside the company name,"* *"Add a 'Copy CIN' button with a 'Copied!' toast,"* or *"Show a small comparison hint when two results share the same first word."*
4. **Edge Case / Scale:** *"Handle pasting a CIN with spaces or lowercase letters,"* or *"Limit initial visible results to 20 with a 'Show more' button."*

### Sample 1: "When I search an old name, show it above fuzzy matches—and handle `and` vs `&`."
- **How to narrate your thinking (before prompting AI):**
  > "Right now in searchEngine.ts, Tier 1 checks exact/prefix CIN and normalized current names, Tier 2 checks substring matches, and Tier 3 runs Fuse.js. If an old name matches exactly or as a substring, it's already ahead of Fuse.js fuzzy hits—I just need to double-check that normalization converts `&` to `and` (or removes both consistently) so 'A and B' matches 'A & B'."
- **What to prompt your AI live:**
  > "In src/search/searchEngine.ts, update my normalizeName helper so `&` is normalized to `and` (with consistent spacing) before suffix stripping. Also verify that an exact or substring match on `old_name` in Tier 2 always ranks above a Tier 3 Fuse.js fuzzy match on `name`, and give me a quick 2-line test case I can run mentally to confirm."
- **How to explain the fix (after checking the diff):**
  > "I updated the single normalizeName helper so both the indexed company strings and the user's query go through the same pipeline—that keeps it DRY and avoids mismatches. I also verified the deduplication step uses a Set of CINs so a company matched in Tier 2 doesn't get duplicated in Tier 3."

### Sample 2: "Add a 'Show only Active' toggle chip and make sure the hidden-by-filter message still works."
- **How to narrate your thinking (before prompting AI):**
  > "Since FilterBar.tsx already drives selectedStatus in App.tsx, I don't need new state—I can reuse selectedStatus for a one-click 'Active only' chip. That way my existing hiddenByFilterCount logic in the search pipeline automatically stays in sync."
- **What to prompt your AI live:**
  > "In src/components/FilterBar.tsx, add a compact toggle chip labeled 'Active only' that sets the existing status filter to 'Active' when clicked (and clears it back to '' when clicked again). Reuse the existing selectedStatus state—do not introduce duplicate state."
- **How to explain the fix (after checking the diff):**
  > "I avoided adding a separate isActiveOnly boolean because two sources of truth for status would easily go out of sync with the dropdown and the 'Reset filters' button. Reusing selectedStatus keeps the state minimal and ensures the 'matches exist in other filters' fallback works out of the box."

### Quick Tip for the Live Call
- **Open the exact file first** before prompting AI—it shows you know your own repo structure.
- **Read the AI's diff out loud for 5 seconds** before accepting it (e.g., *"Looks good, it only touched FilterBar.tsx and didn't add unnecessary state"*). That is usually the exact habit FileSure is testing for.
