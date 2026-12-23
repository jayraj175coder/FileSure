# AI Chat Exports — FileSure Company Search

This folder contains the **full, unedited AI conversations** used to plan, design, build, audit, verify, and ship **FileSure Company Search**.

> **Quickest single-file read:** [FileSure-All-AI-Chats-Combined.docx](./FileSure-All-AI-Chats-Combined.docx) (Word / Google Docs format containing both complete conversations).

| # | Tool | Purpose | Files & Links |
| :--- | :--- | :--- | :--- |
| 1 | **Google Gemini** | Assignment breakdown, architecture & pipeline, approach comparison, PRD, audit prompts, and live-round prep | [DOCX](./01-gemini-planning-chat.docx) · [Markdown](./01-gemini-planning-chat.md) · [Original Share Link](https://gemini.google.com/app/678f8c5d3ce2baab) |
| 2 | **Antigravity (IDE Agent)** | Full implementation, official 600-row CSV integration, automated search verification, bug discovery & fix (`Fuse.js` multi-key dilution), UI/UX polish, CIN decoder, dark mode, and GitHub push | [DOCX](./02-antigravity-build-chat.docx) · [Markdown](./02-antigravity-build-chat.md) · [Printable HTML](./02-antigravity-build-chat.html) |

## Highlight for Reviewers (Real AI Bug Caught & Fixed)
During automated verification (`npm run verify:search`) in Chat 2, a 2-character typo query (`"Kavri Fintch"`) initially returned **0 results** because Fuse.js's multi-key weighted scoring formula diluted the match score past the `0.42` cutoff. Switching to **three separate single-key Fuse.js indexes** (`nameStripped`, `oldNameStripped`, `cinNormalized`) resolved both accuracy and match attribution, and skipping redundant fuzzy scans on Tier 1 exact/CIN hits dropped exact-search latency to **< 1 ms**.
