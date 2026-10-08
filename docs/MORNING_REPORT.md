# Morning report (prototype, 7 Oct 2026)

Built in one unattended cloud session. All phases P0–P8 are done; see `PROGRESS.md` for the log and `docs/DECISIONS.md` for every choice.

## What was built
- **Data pipeline** (`scripts/run_pipeline.py`): Atlas + Census + IEPR downloads → 13 JSON files (3.1 MB) in `web/public/data/` and `data/processed/`. Validated by `06_validate_web_data.py`.
- **Story** (12 chapters C0–C11, 25 event cards, timeline, chapter rail) and **Explorer** (search, Product Space map, product panel with five small multiples, neighbours, peers) and **About the data / About the project**.
- Charts G1–G10 all exist. G1 (yearly + monthly), G2, G3, G4, G5, G6, G7, G8 (+ indexed variant for C7), G9, G10 are interactive, have tooltips, keyboard access and a "Show data" table.
- Screenshots: `docs/screenshots/` (desktop 1440 + mobile 375 for every chapter, the explorer and the About pages).

## How to view it
`cd web && npm install && npm run build && npm run preview`, then open http://localhost:4173. Deep links: `#story/c3`, `#explore/3002`, `#data`, `#project`.

## What is verified (all re-run at the end)
- `run_pipeline.py` OK · pytest 20 · eslint clean · `npm run build` · vitest 50 · Playwright e2e 52.
- e2e covers: every story step activates its graphic, cards open and close with Esc, 24 timeline events, no console errors, axe accessibility (0 serious/critical on all sections), no horizontal scroll at 375 px, explorer deep link and search ("insulin" → 3004), story marks open the explorer, lazy loading (story visible in ~0.5 s before the heavy files load).
- Copy tests: every `{fact}` placeholder resolves, word limits hold, no causal wording, every event has a verified source.

## Data coverage
- Census product data: **2010–2025** (the API has nothing for 2002–2009). IEPR totals: July 2002–July 2026 (2026 is partial). Atlas: 1995–2024.
- Census value matched to an Atlas product: 98.9–99.9% in every year.

## Deviations from the expected facts (details in DECISIONS)
- **Census foreign exports 2025 = $21.8B, not the published $14.7B** (+48%). The gap is systematic: Census API / IEPR non-U.S. = 1.13–1.39 in every year. Cause unknown. We did not rescale. The site shows both sources, never mixes them, and says so on About the data. `foreign_share` (25% in 2025) is computed from IEPR only.
- `pci_rank_2208` 912 (expected 913), `world_3002_growth_x` 17.6 (expected 17.5): within rounding.
- Three VERIFY beats were verified on the web (Bumble Bee closure 2012, Maria landfall 20 Sep 2017, tax reform signed 22 Dec 2017). All 25 beats are in (B25, the Jones Act, was added after checking GAO); none dropped.
- "Disappeared"/"new" product counts are inflated by HS code changes; the largest "disappeared" product is only 0.2% of 2010 exports, and the copy says so.

## Skipped or limited
- All eight Stretch items were done afterwards: presentation mode (`#present`), G7 world map, all-shipments destinations toggle, HS6 "inside this product", EN/ES notice skeleton (Spanish copy itself is not written), meta tags, `npm run deploy` (not published), Jones Act beat. Insulin (HS 300431) has no value in the Census foreign-export data for 2025.
- G1 has no annual/monthly toggle or Census second line in the story (chapter-driven, per "one control" rule).
- Google Fonts could not be confirmed in the sandbox; the site falls back to Georgia/system fonts.
- CKAN open-data API was unreachable (not needed).

## Open questions for the project lead (REQUIREMENTS §11)
1. Which "exports" should lead: foreign (Census) or all shipments (IEPR)? Both are built and labelled.
2. "Neighbours are exporting": Product Space neighbours or neighbouring countries? Both are built (neighbour chips + peer RCA incl. the Dominican Republic).
3. Why does the Census API run above IEPR's non-U.S. total? Can the team check against the Census state exhibit?
4. Time window: Census product data only start in 2010. Is that enough, or should we get 2002–2009 from USA Trade Online (login)?
5. Team names and contact details for About the project (left out on purpose).

## Top 5 next steps
1. Resolve the Census vs IEPR gap, then fix the foreign-share wording if needed.
2. Check why insulin (300431) has no foreign-export value in the Census data (HS6 detail is built).
3. Review the copy with the team and partner organisation; add Spanish.
4. Write the Spanish copy (the toggle and notice exist) and get native review.
5. Decide on hosting (`npm run deploy` builds to docs/site/) and add a feedback channel and team credits.
