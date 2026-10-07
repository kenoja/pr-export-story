# PROGRESS

The agent's checklist and log. Your next task is the **first unchecked line that is not marked BLOCKED**. Task details are in `INSTRUCTIONS.md`.

- Mark a task `- [x]` only when its acceptance checks pass.
- Mark a blocked task like this: `- [ ] P1.2 … BLOCKED: <reason> | fallback: <what you did>`.
- When P8.2 is done, add the line `ALL PHASES COMPLETE` directly under this paragraph, then continue with Stretch.

## Phase 0: Setup
- [x] P0.1 Environment check (python, node, npm, git, CENSUS_API_KEY present?)
- [x] P0.2 Git init + .gitignore + initial commit
- [x] P0.3 Python venv + requirements + existing tests pass

## Phase 1: Data acquisition
- [ ] P1.1 Atlas download + row-count checks BLOCKED: network policy denies atlas.hks.harvard.edu and dataverse.harvard.edu (curl 403 at proxy, WebFetch ENOTFOUND; 2 attempts) | fallback: none yet, script unchanged
- [ ] P1.2 Census download (2002–2025 probe, coverage.json, 2025 sanity check) BLOCKED: network policy denies api.census.gov (key is present) | fallback: script updated (YEARS 2002–2025, no-data years recorded, retries, coverage.json) but not run
- [ ] P1.3 IEPR totals (Exhibit 1) + parser test; try Exhibits 4/10 (postback)

## Phase 2: Processing
- [ ] P2.1 HS harmonisation + coverage.json
- [ ] P2.2 products.json + aliases.json
- [ ] P2.3 pr_series / trajectories / sectors / concentration
- [ ] P2.4 pci.json (ranks over goods)
- [ ] P2.5 destinations.json + peers.json
- [ ] P2.6 product_space.json
- [ ] P2.7 totals.json (IEPR + Census + foreign_share)
- [ ] P2.8 events.json from STORY_BEATS (verify or drop VERIFY beats)
- [ ] P2.9 facts.json + cross-check table
- [ ] P2.10 run_pipeline.py + 06_validate_web_data.py + README

## Phase 3: Web scaffold
- [ ] P3.1 Vite React TS scaffold + deps + Playwright
- [ ] P3.2 Shell, tokens, hash routing, footer
- [ ] P3.3 Typed data layer + lazy explorer data
- [ ] P3.4 chapters.json copy (all M chapters) + facts fill + copy tests
- [ ] P3.5 Chart kit (frame, tooltip, data table, empty state) + G1–G10 skeletons

## Phase 4: Story
- [ ] P4.0 Scrollytelling frame + progress rail + timeline + cards
- [ ] P4.1 C0 Hero (G1)
- [ ] P4.2 C1 Cane fields to factory floors (G5)
- [ ] P4.3 C3 Section 936 (G1 + G2)
- [ ] P4.4 C4 Fewer plants, bigger numbers (G1)
- [ ] P4.5 C5 What vanished, what stayed (G3 + G4)
- [ ] P4.6 C6 Debt, hurricane, new tax map (G1 monthly)
- [ ] P4.7 C8 Tariffs and reshoring (G1 monthly)
- [ ] P4.8 C9 Invisible three quarters (G6 + G7)
- [ ] P4.9 C10 Complexity scatter (G8)
- [ ] P4.10 C11 Product Space (G9) → hand-over to Explore
- [ ] P4.11 C7 Vaccine economy + C2 Oil detour (S/C)

## Phase 5: Explorer
- [ ] P5.1 Search (names, codes, aliases)
- [ ] P5.2 Product Space map (zoom, click, neighbours, year slider)
- [ ] P5.3 Product panel G10 a–e
- [ ] P5.4 Neighbours + peers
- [ ] P5.5 Story → Explore entry points

## Phase 6: About
- [ ] P6.1 About the Data
- [ ] P6.2 About the Project

## Phase 7: Quality
- [ ] P7.1 Accessibility
- [ ] P7.2 Responsive (375 px, no horizontal scroll)
- [ ] P7.3 Performance + data size
- [ ] P7.4 Content audit (facts, sources, causal wording, tone)
- [ ] P7.5 Full check (pipeline, pytest, lint, build, vitest, e2e)

## Phase 8: Handover
- [ ] P8.1 docs/MORNING_REPORT.md
- [ ] P8.2 README + final commit + ALL PHASES COMPLETE

## Stretch (top-down, only after ALL PHASES COMPLETE)
- [ ] S1 Presentation mode #present
- [ ] S2 G7 world map with flows
- [ ] S3 IEPR Exhibits 4/10 retry + U.S.-mainland toggle
- [ ] S4 HS6 detail (insulin etc.)
- [ ] S5 Spanish toggle skeleton
- [ ] S6 Polish (fonts, meta)
- [ ] S7 GitHub Pages build (no push)
- [ ] S8 Verify more beats (Jones Act, dates)

## Blocked
- P1.1, P1.2: data hosts not reachable from the cloud session. Allow atlas.hks.harvard.edu, dataverse.harvard.edu, api.census.gov, apps.estadisticas.pr, datos.estadisticas.pr (and en.wikipedia.org for beat checks) in the environment's network settings, or run Phase 1 on the laptop.

## Log
- 2026-10-07 | setup | files prepared by Claude (Cowork) for the overnight run | next: P0.1
- 2026-10-07 22:43 UTC | P0.1 | done | cloud session; python 3.13, node 22.22, npm 10.9, git 2.43, key present; recorded in DECISIONS | next: P0.2
- 2026-10-07 22:43 UTC | P0.2 | done | repo already initialised; .gitignore has all required entries; snapshot commit | next: P0.3
- 2026-10-07 22:43 UTC | P0.3 | done | .venv created, requirements installed, pytest 6 passed | next: P1.1
- 2026-10-07 22:46 UTC | P1.1 | BLOCKED | Atlas + Dataverse denied by network policy (2 attempts) | next: P1.2
- 2026-10-07 22:46 UTC | P1.2 | BLOCKED | api.census.gov denied; 02 script edited per INSTRUCTIONS step 1 (untested against live API) | next: P1.3
- 2026-10-07 22:46 UTC | status | stopped on user request after P1.2 script edit. P1.3 not started (04_download_iepr.py not created). WebSearch works (usable for P2.8 beat checks); all data downloads blocked | next: P1.3
