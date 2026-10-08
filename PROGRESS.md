# PROGRESS

The agent's checklist and log. Your next task is the **first unchecked line that is not marked BLOCKED**. Task details are in `INSTRUCTIONS.md`.

- Mark a task `- [x]` only when its acceptance checks pass.
- Mark a blocked task like this: `- [x] P1.2 … BLOCKED: <reason> | fallback: <what you did>`.
- When P8.2 is done, add the line `ALL PHASES COMPLETE` directly under this paragraph, then continue with Stretch.

ALL PHASES COMPLETE

## Phase 0: Setup
- [x] P0.1 Environment check (python, node, npm, git, CENSUS_API_KEY present?)
- [x] P0.2 Git init + .gitignore + initial commit
- [x] P0.3 Python venv + requirements + existing tests pass

## Phase 1: Data acquisition
- [x] P1.1 Atlas download + row-count checks
- [x] P1.2 Census download (2002–2025 probe, coverage.json, 2025 sanity check)
- [x] P1.3 IEPR totals (Exhibit 1) + parser test; try Exhibits 4/10 (postback)

## Phase 2: Processing
- [x] P2.1 HS harmonisation + coverage.json
- [x] P2.2 products.json + aliases.json
- [x] P2.3 pr_series / trajectories / sectors / concentration
- [x] P2.4 pci.json (ranks over goods)
- [x] P2.5 destinations.json + peers.json
- [x] P2.6 product_space.json
- [x] P2.7 totals.json (IEPR + Census + foreign_share)
- [x] P2.8 events.json from STORY_BEATS (verify or drop VERIFY beats)
- [x] P2.9 facts.json + cross-check table
- [x] P2.10 run_pipeline.py + 06_validate_web_data.py + README

## Phase 3: Web scaffold
- [x] P3.1 Vite React TS scaffold + deps + Playwright
- [x] P3.2 Shell, tokens, hash routing, footer
- [x] P3.3 Typed data layer + lazy explorer data
- [x] P3.4 chapters.json copy (all M chapters) + facts fill + copy tests
- [x] P3.5 Chart kit (frame, tooltip, data table, empty state) + G1–G10 skeletons

## Phase 4: Story
- [x] P4.0 Scrollytelling frame + progress rail + timeline + cards
- [x] P4.1 C0 Hero (G1)
- [x] P4.2 C1 Cane fields to factory floors (G5)
- [x] P4.3 C3 Section 936 (G1 + G2)
- [x] P4.4 C4 Fewer plants, bigger numbers (G1)
- [x] P4.5 C5 What vanished, what stayed (G3 + G4)
- [x] P4.6 C6 Debt, hurricane, new tax map (G1 monthly)
- [x] P4.7 C8 Tariffs and reshoring (G1 monthly)
- [x] P4.8 C9 Invisible three quarters (G6 + G7)
- [x] P4.9 C10 Complexity scatter (G8)
- [x] P4.10 C11 Product Space (G9) → hand-over to Explore
- [x] P4.11 C7 Vaccine economy + C2 Oil detour (S/C)

## Phase 5: Explorer
- [x] P5.1 Search (names, codes, aliases)
- [x] P5.2 Product Space map (zoom, click, neighbours, year slider)
- [x] P5.3 Product panel G10 a–e
- [x] P5.4 Neighbours + peers
- [x] P5.5 Story → Explore entry points

## Phase 6: About
- [x] P6.1 About the Data
- [x] P6.2 About the Project

## Phase 7: Quality
- [x] P7.1 Accessibility
- [x] P7.2 Responsive (375 px, no horizontal scroll)
- [x] P7.3 Performance + data size
- [x] P7.4 Content audit (facts, sources, causal wording, tone)
- [x] P7.5 Full check (pipeline, pytest, lint, build, vitest, e2e)

## Phase 8: Handover
- [x] P8.1 docs/MORNING_REPORT.md
- [x] P8.2 README + final commit + ALL PHASES COMPLETE

## Stretch (top-down, only after ALL PHASES COMPLETE)
- [x] S1 Presentation mode #present
- [x] S2 G7 world map with flows
- [x] S3 IEPR Exhibits 4/10 retry + U.S.-mainland toggle
- [x] S4 HS6 detail (insulin etc.)
- [x] S5 Spanish toggle skeleton
- [x] S6 Polish (fonts, meta)
- [x] S7 GitHub Pages build (no push)
- [x] S8 Verify more beats (Jones Act, dates)

## Blocked
(none yet)

## Log
- 2026-10-07 | setup | files prepared by Claude (Cowork) for the overnight run | next: P0.1
- 2026-10-07 UTC | P0.1-P0.3 | done | env recorded in DECISIONS; repo already initialised (setup commit), .gitignore has all required entries; venv + deps ok; 6 pytest pass | next: P1.1
- 2026-10-07 UTC | P1.1 | done | Atlas download; row counts within 2% (hs92 products 1248, product_year 37437, peers 142089, edges 4316, umap 865); 3002 PCI 1.277 (2024) / 0.464 (2003) | next: P1.2
- 2026-10-07 UTC | P1.2 | done (with flagged discrepancy) | Census 2010-2025 downloaded (2002-2009 = HTTP 204, in coverage.json); 2025 DET sum $21,791.6M vs published $14,702.4M (+48%, FAILS the ±3% check; logged in DECISIONS, not "fixed") | next: P1.3
- 2026-10-07 UTC | P1.3 | done | 04_download_iepr.py: Exhibit 1 (289 months to 2026-07; annual sums 2003 55.89B, 2016 72.35B, 2025 62.48B ok), Exhibits 4 and 10 via postback parsed to CSV; parse fns in transform.py; 3 new tests, 9 pytest pass; CKAN unreachable (skipped) | next: P2.1
- 2026-10-07 UTC | P2.1-P2.7, P2.9, P2.10 | done | transform.py + 05_build_web_data.py + 06_validate + run_pipeline.py; 16 pytest pass; pipeline OK end to end, 13 JSON files 3.1 MB; match share >=98.9%/yr; sectors==totals; PS 865 nodes/4316 edges; PCI ranks 3004=497, 3002=65, 2937=33 match; DEVIATIONS logged: census_foreign 21.8bn vs 14.7bn expected, foreign_share built from IEPR only (25.0%) | next: P2.8
- 2026-10-07 UTC | P2.8 | done | events.json (24 events, all verified, <=70 words, >=1 source); verified 3 VERIFY beats via web (Bumble Bee closure announced 1 May 2012, effective 30 Jun; Maria landfall 20 Sep 2017; TCJA signed 22 Dec 2017), STORY_BEATS updated; tests/test_events.py (pytest 19 ok); vitest for events comes with P3.1 | next: P3.1
- 2026-10-07 UTC | P3.1 | done | web/ scaffolded by hand (npm create vite refused: dir not empty): Vite 8 + React 19 + TS 6 strict + d3 + scrollama + vitest + Playwright; build, vitest (1), lint, e2e smoke (1) all pass | next: P3.2
- 2026-10-07 UTC | P3.2 | done | tokens.css (muted ink darkened to #5b6471 for contrast), global.css, sticky nav, hash routing (route.ts + 3 vitest), site.json, footer, Google Fonts link; e2e: nav clicks scroll to all 4 sections, no console errors (font-load failures filtered by URL) | next: P3.3
- 2026-10-07 UTC | P3.3 | done | types.ts (all JSON contracts), data.ts (load/useData, missing file -> {error:'not available'}), 3 vitest
- 2026-10-07 UTC | P3.4 | done | chapters.json (10 M chapters C0,C1,C3,C4,C5,C6,C8,C9,C10,C11; steps <=45 words, body <=90, 1-3 cards each), facts.ts fill(), 6 new facts added to the pipeline (iepr_last_month, iepr_2017_08/09_bn, chemicals_share_first/latest_pct, atlas_last_year); vitest 14 ok (placeholders resolve, word limits, card ids exist, no causal wording). S/C chapters C7, C2 come in P4.11 | next: P3.5
- 2026-10-07 UTC | P3.5 | done | chart kit (ChartFrame with export-definition label + Show data toggle + empty state, DataTable, Tooltip, useSize, palette with contrast test, charts.json strings) + G1-G10 SKELETONS (frame/empty state/aria only; drawing is added in the chapter tasks). vitest 19 ok, build, lint ok. NOTE: the two intermediate P3.4 commits (6ea3603, 1c19fda) had 1 failing copy test (causal-wording check); fixed in 9b6b0c4 | next: P4.0
- 2026-10-07 UTC | P4.0 | done | Story.tsx (Scrollama offset .6, sticky graphic right on >=900px / on top on mobile, data-active-step), progress rail with years, 24-event timeline, card side panel / bottom sheet closable with Esc; lazy explorer data loads after idle; e2e: all 25 steps scroll+activate, card open/Esc, timeline 24 dots; vitest 19, build, lint ok; screenshot inspected (chart areas are still skeleton-empty until P4.1+) | next: P4.1
- 2026-10-07 UTC | P4.1 | done | G1 implemented (annual/monthly, partial-year hollow point, event markers incl. 'before our data' edge marker, tooltip with top product from Census, keyboard arrows, Show data table); C0 hero e2e + desktop/mobile screenshots inspected (fixed label overlap, removed dashed line that implied a drop); events.json gained `month` for 7 events; vitest 23 ok | next: P4.2
- 2026-10-07 UTC | P4.2 | done | G5 grouped bars from content/jobs.json (figures from B03, labelled secondary source), reveal by decade; C1 e2e + screenshots (desktop/mobile) inspected; e2e 8 ok | next: P4.3
- 2026-10-07 UTC | P4.3 | done | G2 stacked area (absolute/share by state, legend isolate, tooltip) + G1 markers for C3 (B06 shown at the left edge as 'before our data', B07 at 2006); sector colour clash fixed; vitest 26, e2e 10 ok; screenshots inspected | next: P4.4
- 2026-10-07 UTC | P4.4 | done | C4 uses G1 with peak annotation + two-line plants-vs-exports note (fixed clipping on mobile); e2e + screenshots (desktop/mobile) inspected | next: P4.5
- 2026-10-07 UTC | P4.5 | done | G3 beeswarm (d3-force, status reveal per step, click -> explore) + G4 ghost lines (top 15 + 5 largest disappeared as dashed tails, symlog y); pipeline now also emits status 'transient' (199 products above $100k in some year but not at either end); vitest 30, e2e + screenshots inspected | next: P4.6
- 2026-10-07 UTC | P4.6, P4.7 | done | C6 and C8 use G1 monthly with event markers (3 label lanes, labels right of marker); the Sept 2017 dip ($3.1B vs $5.8B in Aug) is visible and quoted via facts; C8 text says effects are too early to see; e2e + desktop/mobile screenshots inspected | next: P4.8
- 2026-10-07 UTC | P4.8 | done | G6 waffle with year slider (IEPR Exhibit 10, 2025 = 75/25) + G7 top-5 destinations with product picker and 'Explore this product' link; lazy files show a loading state (not 'not available') while they load; vitest 32, e2e + screenshots inspected | next: P4.9
- 2026-10-07 UTC | P4.9 | done | G8 scatter (PCI 2024 x PR foreign exports 2024 on log y; size = world trade; sector legend isolate; 6 focus products labelled/focusable; click -> explore; data table); vitest 34; e2e + screenshots inspected (labels flip to the left near the right edge; one small label/dot overlap left) | next: P4.10
- 2026-10-07 UTC | P4.10 | done | G9 Product Space (865 nodes, 4316 links as one path, PR products sized by value, filled when RCA>=1, year slider 2010-2024, d3-zoom with Ctrl+wheel / two-finger touch so the page still scrolls, +/-/reset buttons, selection + neighbour highlight props for the explorer); C11 e2e + screenshots; the story hands over via click -> #explore/<hs4> | next: P4.11
- 2026-10-07 UTC | P4.11 | done | C7 vaccine economy (G8 indexed view: PR foreign exports vs world exports of 3002/3004, both = 100 in 2010; toggle between the two products) and C2 oil detour (G1 with the B05 marker 'before our data'); story now has 12 chapters in chronological order; copy tests ok (vitest 37); e2e + screenshots for all 12 chapters | next: P5.1
- 2026-10-07 UTC | P5.1-P5.5 | done | search combobox (name, everyday alias, HS code; 4 vitest incl. insulin -> 3004), explorer with G9 map (selected product centred, neighbours highlighted, zoom buttons, wheel zoom on), product panel (header chips, G10 a-e small multiples with synced hover year, neighbour chips with 'PR exports this' badge, peers incl. Dominican Republic as regional neighbour), story marks in G4/G8/G9 open #explore/<hs4> (e2e); deep links keep their place while the page grows (instant re-scroll for 4 s); explorer desktop + mobile screenshots inspected | next: P6.1
- 2026-10-07 UTC | P6.1, P6.2 | done | About the data (3 sources with licences, two export definitions, 4-term glossary <=60 words, method, coverage table from coverage.json incl. HS match share, Census vs IEPR cross-check table, 11 limitations <=50 words, full facts table, JSON download links, data date) and About the project (why, partners by role, team without names, prototype notice, feedback placeholder; no personal names or emails). Rail now hides outside the story. vitest 47 + e2e ok; screenshots inspected. One unverified sentence I had written ('most people ... know little') was removed | next: P7.1
- 2026-10-07 UTC | P6.1, P6.2 (fix) | done | the previous commit contained a broken about.json (my edit clobbered the headings line; I chained the commit after a failing check). Fixed: JSON valid, vitest 47, build, lint, e2e 35 pass. Lesson: gate commits on the checks (&&) from now on
- 2026-10-07 UTC | P7.1, P7.2 | done | axe (wcag2a/aa, 21a/aa): 0 serious/critical on story, explore, data, project, nav+footer; fixes: chart wrapper role img -> group (nested interactive), svg role/aria on G1, step text no longer faded with opacity (contrast), keyboard + focus-visible tests; mobile: nav short labels at <560px (links have aria-label), card chips/footnote moved outside the sticky grid, no horizontal scroll at 375 px for every step/explorer/about (e2e), bottom-sheet card fits; e2e 45, vitest 47, lint, build ok | next: P7.3
- 2026-10-07 UTC | P7.3 | done | `npm run size`: dist 3.5 MB total, code 414 KB (131 KB gzip JS), data 3.1 MB in 13 files (budget 6 MB); e2e: story visible after ~0.5 s and pci/destinations/peers/product_space are only requested after idle (not before the story renders) | next: P7.4
- 2026-10-07 UTC | P7.4 | done | content audit of all 12 chapters, 24 cards, About pages against STORY_BEATS and facts. Fixes: C5 no longer headlines a one-off (largest 'disappeared' product was only 0.2% of 2010 exports; text now says so, with a new fact); C8 misattribution corrected ('the development secretary said', not 'companies said'); tariff reading labelled 'One reading'; 'kept rising until 2016' replaced by 'peaked in 2016' (2009-2012 dips); B04/B11/B12 'how you can see it' lines now state what the foreign-export data shows (sugar < $0.1M, prepared fish < $0.8M, spirits $54M) instead of unverified guesses about the mainland; C7 'bigger part of world trade' replaced by the measured growth; causal-wording test extended; vitest 47, pytest 19, e2e 46 | next: P7.5
- 2026-10-07 UTC | P7.5 | done | full check in one chain: run_pipeline OK (13 files, 3.16 MB), pytest 19, eslint clean, build ok, vitest 47, e2e 46 (incl. axe, 375px, performance, story steps, explorer, about); 29 screenshots in docs/screenshots. Not verified: Google Fonts loading (the sandbox may block it; the CSS falls back to Georgia/system fonts) | next: P8.1
- 2026-10-07 UTC | P8.1, P8.2 | done | docs/MORNING_REPORT.md, README (website section), ALL PHASES COMPLETE line | next: S1
- 2026-10-07 UTC | S3 | done | Exhibits 4/10 already worked (P1.3); new `destinations_all.json` (top 10 destinations of all shipments incl. the United States, full years) and a G7 toggle 'One product (foreign only)' / 'All shipments (incl. U.S. mainland)' labelled IEPR; e2e 47 | next: S1
- 2026-10-07 UTC | S1 | done | #present: full-screen presentation of all 33 steps (chapter title, period, big text + the step's chart), ArrowRight/Down/PageDown/Space next, ArrowLeft/Up/PageUp back, Home/End, Esc exits to #story; e2e present.spec; screenshot inspected | next: S2
- 2026-10-07 UTC | S2 | done | G7 world map (Natural Earth 50m from world-atlas, fetched lazily, committed as web/public/data/world-50m.json) with great-circle flow lines from Puerto Rico to the top ten destinations, width = value; year slider (also for bars); works for one product (Census) and for all shipments (IEPR); names not on the map (e.g. none placed wrongly: Guadeloupe, Martinique, French Guiana, Netherlands Antilles use fixed points) are listed under it; geo tests; e2e 49, vitest 49, data+map 3.8 MB total | next: S4
- 2026-10-08 UTC | S4 | done | Census HS6 totals for the latest year (02 script, 1,787 codes) -> hs6.json (49 products with >= 2 sub-products above $1M, top 6 with shares); product panel section 'Inside this product'; finding: insulin (300431) has NO value in Census foreign exports for 2025 (the 3004 value is 97% '300490 medicaments nesoi'), so the panel says so plainly instead of implying a figure; pytest 20, vitest 50, e2e 50 | next: S5
- 2026-10-08 UTC | S5 | done | EN/ES toggle in the nav: Spanish shows a notice in Spanish (lang="es") that texts are still English; the page language stays English (honest skeleton); e2e
- 2026-10-08 UTC | S6 | done | meta description, Open Graph/Twitter tags, theme colour, SVG favicon, noscript text; fonts use display=swap with preconnect; e2e checks title/meta/favicon and no console errors
- 2026-10-08 UTC | S7 | done | `npm run deploy` builds to docs/site/ (relative base, or VITE_BASE=/repo/); checked it serves index and data from a plain static server; docs/site/ is gitignored; NOT pushed or published
- 2026-10-08 UTC | S8 | done | Jones Act verified from the GAO product page (GAO-13-260) and added as beat B25 (law, card in C9); Maria and tax-reform dates were already verified in P2.8; Microsoft anecdote and 'largest exporter' stay out (unverified). Events now 25; vitest 50, pytest 20, e2e 52 | next: DONE (all stretch items checked)
- 2026-10-08 UTC | status | ALL PHASES COMPLETE and all 8 Stretch items done. Final state: pipeline OK (15 JSON files + map), pytest 20, vitest 50, eslint clean, build ok, e2e 52, 31+ screenshots in docs/screenshots. Open items for people (not blockers): Census vs IEPR gap, Spanish copy, team credits and feedback contact, hosting decision. Details in docs/MORNING_REPORT.md
- 2026-10-08 UTC | fix | done | Windows build failed: src/explore/search.ts and Search.tsx differ only in case (fine on Linux, a clash on Windows/macOS). Renamed the logic file to searchProducts.ts (+ test); no other case-only duplicates in the repo; build, vitest 50, lint, explorer e2e ok
