# INSTRUCTIONS: how to build the prototype

This is the build manual for the agent. Do the tasks **in order**, as they appear in `PROGRESS.md`.

- Each task below has steps, files and **acceptance checks**.
- A task is done only when its checks pass. Rules and conventions live in `CLAUDE.md`. *What* to build lives in `REQUIREMENTS.md`.

**Shell notes:** in a cloud session (Linux) use `.venv/bin/python` as `$PY`, and the `CENSUS_API_KEY` comes from the environment settings. On Windows:
- The Bash tool runs Git Bash. Use forward slashes.
- Python lives in the venv at `.venv/Scripts/python.exe`, written below as `$PY`.
- If only PowerShell is available, use `.\.venv\Scripts\python.exe` and the same npm commands.
- Never start a dev server that keeps running. Use `npm run build`, plus Playwright's `webServer` for browser tests.

---

## Phase 0: Setup

### P0.1 Environment check
1. Read `CLAUDE.md`, `REQUIREMENTS.md`, this file, `FINDINGS.md` and `docs/STORY_BEATS.md`.
2. Run `python --version` (needs ≥ 3.10), `node --version` (needs ≥ 20.19), `npm --version` and `git --version`.
3. Check the Census key **without printing it**: `python -c "import os;print('CENSUS_API_KEY set:', bool(os.environ.get('CENSUS_API_KEY')))"`.
4. Write the results to `docs/DECISIONS.md` under "Environment".

**Accept:** the versions are recorded.
- If Node is missing or too old, mark every Phase 3+ task BLOCKED with the reason. Do Phases 1–2 anyway, then write MORNING_REPORT.md.
- If the key is missing, follow the fallback in P1.2.

### P0.2 Git
- Run `git init` if `.git` doesn't exist.
- Check that `.gitignore` contains `data/raw/`, `.venv/`, `node_modules/`, `web/dist/`, `logs/`, `test-results/`, `playwright-report/`.
- Commit everything with the message `P0.2: initial snapshot`.

**Accept:** `git log` shows the commit.

### P0.3 Python environment
- Run `python -m venv .venv`, then `$PY -m pip install -r requirements.txt`.
- Run `$PY -m pytest tests -q`.

**Accept:** 6 tests pass.

---

## Phase 1: Data acquisition

### P1.1 Atlas
- Run `$PY scripts/01_download_atlas.py`.
- Expected files in `data/raw/atlas/`:

| File | Expected size |
|---|---|
| `products_hs92.csv` | 1,248 rows |
| `products_hs12.csv` | 1,231 rows |
| `product_year_hs92.csv` | ≈ 30 × 1,247 rows (1995–2024) |
| `product_year_hs12.csv` | ≈ 13 × 1,231 rows |
| `peers_hs92.csv` | ≈ 5 × 28,500 rows |
| `top_edges_hs92.csv` | 4,316 data rows |
| `umap_layout_hs92.csv` | 865 data rows |

- If the script fails, fix it. All its GraphQL query strings were verified live on 7 Oct 2026.

**Accept:** row counts are within ±2% of the table. Spot check: product 3002 (HS92) has PCI ≈ 1.28 in 2024 and ≈ 0.46 in 2003.

### P1.2 Census (Puerto Rico product × destination)
1. Edit `scripts/02_download_census_pr.py`:
   - Set `YEARS = range(2002, 2026)`.
   - Change the error handling so that a year with **no data** (HTTP 204, or an empty or error body mentioning an unknown time) is recorded as "unavailable" and skipped. Real errors (401, 5xx after 3 retries with backoff) still fail loudly.
   - Write `data/raw/census/coverage.json` listing the available and unavailable years.
2. Run the script.
3. **Sanity check:** for 2025, the sum over DET rows (excluding `cty_code == "-"`) should be within ±3% of $14,702.4M, the published Census origin-of-movement total. Record the result.
4. **Fallback, if the key is missing or rejected:**
   - Mark P1.2 BLOCKED with "no Census key".
   - Skip all product-level PR data. Charts that need it (G2, G3, G4, G7, G10a/d, PR parts of G8/G9) render their "Data not available yet" state.
   - Never invent data. Continue with everything else.

**Accept:** the CSV exists, coverage is recorded, and the sanity check has been run and recorded.

### P1.3 IEPR totals (all outbound shipments, incl. U.S. mainland)
1. Create `scripts/04_download_iepr.py`.
2. Fetch the default page with a GET request: `http://apps.estadisticas.pr/iepr/Publicaciones/Proyectosespeciales/ComercioExterno/Resumen.aspx`.
   - Parse the Exhibit 1 table. Rows look like `MM/YYYY | Balance | Import | Export`, with comma-formatted numbers.
   - Save `data/raw/iepr/exhibit1_monthly.csv` with the columns `month (YYYY-MM), exports_usd, imports_usd, balance_usd`.
   - Save the raw HTML as `data/raw/iepr/resumen_exhibit1.html`.
3. **Should:** Exhibits 4 (exports by HTS category, `ftrade_e_hs_s`) and 10 (exports by destination country, `ftrade_e_cty`) need an ASP.NET postback:
   - GET the page and read the hidden inputs (`__VIEWSTATE`, `__VIEWSTATEGENERATOR`, `__EVENTVALIDATION`, plus any others).
   - POST them back with `__EVENTTARGET=dnn$ctr244927$import_export_reports$ddl_exhibits` and the select field `dnn$ctr244927$import_export_reports$ddl_exhibits=<value>`.
   - Save the raw HTML and parse the tables to CSV.
   - Give up after 2 genuine attempts and record it (this is read-only public data, so don't hammer the server).
4. **Could:** CKAN API `https://datos.estadisticas.pr/api/3/action/package_show?id=comercio-externo`. It was down on 7 Oct 2026, so try once.
5. Add a parser test in `tests/test_iepr.py` using a small saved HTML fixture, `tests/fixtures/iepr_exhibit1_sample.html`, containing a few rows.

**Accept:** the annual sums of exports are 2003 ≈ $55.9B, 2016 ≈ $72.4B (the maximum) and 2025 ≈ $62.5B, each within ±$0.2B. The tests pass.

---

## Phase 2: Processing (raw → web JSON)

Put **pure, tested functions** in `scripts/transform.py`.
- Move `concentration`, `trajectories`, `rca` and `top_destinations` there from `03_explore.py`. Keep `03_explore.py` working by importing them from there.
- Point `tests/test_explore.py` at `transform.py`.

Do the I/O in `scripts/05_build_web_data.py`, which writes to **both** `data/processed/` and `web/public/data/`. Use compact JSON with no indentation. Round values to whole USD and PCI to 3 decimals.

Constants (in `transform.py`): `MIN_VALUE = 100_000` USD and `FOCUS = ["3004","3002","2937","9018","9021","3822","2208"]`.

### P2.1 HS harmonisation
1. For each Census HS4 code and year, try an exact match against the Atlas HS12 codes, then against the Atlas HS92 codes.
2. For unmatched codes with value ≥ $10M in any year, call the Atlas `conversionPath(sourceCode, sourceClassification: HS2022 or HS2017, targetClassification: HS1992)`.
   - Use 6-digit children if needed, then aggregate to 4 digits.
   - Cache the results in `data/raw/atlas/conversion_cache.json`.
   - If a code maps one-to-one to a single HS92 4-digit code, use it. Otherwise mark it `split` and keep it unmatched.
3. Write `coverage.json`:
   ```json
   {"census_years":[..], "iepr_years":[..], "atlas_years":[..],
    "hs_match":[{"year":2024,"matched_share":0.97,"unmatched":[{"hs4":"3002","value_usd":...,"reason":"split"}]}]}
   ```

**Accept:**
- A test with a synthetic code table covers all three cases (exact, converted, split).
- The matched share of value is ≥ 90% for every year, or the reason is documented in DECISIONS.md.

### P2.2 Products and sectors
- Write `products.json`: one entry per HS4 product that PR exported (≥ MIN in any year) **or** that is in the Product Space.
  ```ts
  { hs4: string; name: string; sector: string; hs92_match: "exact"|"converted"|"split"|"none";
    in_product_space: boolean; x?: number; y?: number; cluster?: string; aliases?: string[] }
  ```
- Sector = Atlas `sector` (top parent).
- Aliases come from `web/src/content/aliases.json`, which you create. Examples: insulin→3004, vaccines→3002, rum→2208, "medical devices"→9018, 9021, "IV bags"→9018.

**Accept:** every product in `pr_series.json` has a products entry.

### P2.3 PR series, RCA and trajectories
- `pr_series.json`: `{ [hs4]: {year, value_usd, rca|null}[] }`. Use DET rows only. RCA is null for years without Atlas world data.
- `trajectories.json`: `Trajectory[]` from `start = first Census year`, `end = last full Census year`. Also compute the window 2013→end if the start is earlier than 2013, stored as `trajectories_2013.json`.
- `sectors.json`: `{year, sector, value_usd}[]`.
- `concentration.json`: per year `{year, total_usd, n_products, top1_share, top3_share, hhi, top1_hs4}`.

**Accept:** pytest covers the RCA and trajectory edge cases (the tests already exist; keep them passing). The sum of `sectors.json` for a year equals the PR total for that year.

### P2.4 PCI
- `pci.json`: `{ [hs4]: {year, pci, rank, n, world_usd}[] }` for the products in `products.json`, years 2002–latest.
- Rank 1 = most complex, over **goods only** in that year (`productType == "good"`).
- Use HS92 for the long series.

**Accept:** 3004 has rank ≈ 497 and 3002 rank ≈ 65 in 2024 (±5). The PCI of 3002 is ≈ 0.46 in 2003.

### P2.5 Destinations and peers
- `destinations.json`: `{ [hs4]: { [year]: {country, value_usd}[] } }`. Top 10 single countries (DET, excluding the total and groups). Only products ≥ $1M in that year.
- `peers.json`: `{ [iso3]: { [hs4]: {year, value_usd, rca, share}[] } }` for the products PR exports ≥ $10M in its latest year.

**Accept:** a test checks that no group names or "TOTAL" appear (the test already exists for the function).

### P2.6 Product Space
- `product_space.json`: `{ nodes: {hs4, x, y, cluster}[], edges: [hs4, hs4][] }` from the Atlas layout and edge files.

**Accept:** 865 nodes and 4,316 edges, and every edge endpoint is a node.

### P2.7 Totals
- `totals.json`: `{ iepr: {year, exports_usd, imports_usd, months}[], iepr_monthly: {month, exports_usd, imports_usd}[], census_foreign: {year, exports_usd}[], foreign_share: {year, foreign_usd, total_usd, share}[] }`.
- `foreign_share` only covers years where both sources have 12 months.

**Accept:** the 2025 share is ≈ 0.235 (±0.02), if Census is available.

### P2.8 Events
- Convert `docs/STORY_BEATS.md` into `web/src/content/events.json`:
  ```ts
  { id: "B06", date: "1976", year: 1976, type: "law", chapter: "c3", title, text, how_to_see, sources: {label,url}[], status: "verified"|"VERIFY" }
  ```
- Before converting a `VERIFY` beat, try to verify it (WebSearch/WebFetch on reputable sources). If it's verified, update STORY_BEATS.md with the source. If it isn't, **exclude** it from events.json and log the decision.

**Accept:** a vitest test checks that every event has ≥ 1 http(s) source, `status == "verified"`, and text ≤ 70 words.

### P2.9 Facts
- `facts.json`: `{ [key]: {value, unit, label, source, computed_by} }`, computed by `05_build_web_data.py`. Required keys:
  ```
  iepr_first_full_year, iepr_exports_first_full_year_bn, iepr_peak_year, iepr_peak_bn,
  iepr_latest_full_year, iepr_exports_latest_bn, iepr_imports_latest_bn, iepr_exports_per_day_latest_m,
  census_first_year, census_last_year, census_foreign_latest_bn, foreign_share_latest_pct, not_foreign_share_latest_pct,
  top1_name_latest, top1_share_latest_pct, top3_share_latest_pct, hhi_latest, n_products_latest,
  n_grew, n_declined, n_disappeared, n_new, largest_disappeared_name, largest_disappeared_start_m,
  pci_n_latest, pci_rank_3004_latest, pci_rank_3002_latest, pci_3002_2003, pci_3002_latest, pci_rank_2937_latest,
  pci_rank_2208_latest, world_3002_growth_x, irl_2937_world_share_pct_latest, dom_9018_rca_latest, n_rca_gt1_latest,
  ps_nodes, ps_goods, ps_edges, hs_match_share_latest_pct
  ```
- Keys that depend on missing data get `value: null` plus a `reason`, and the UI shows "n/a".

**Cross-check against the values found on 7 Oct 2026** (log any deviation):

| Key | Expected |
|---|---|
| `iepr_exports_first_full_year_bn` | 55.9 |
| `iepr_peak_year` | 2016 |
| `iepr_peak_bn` | 72.4 |
| `iepr_exports_latest_bn` | 62.5 |
| `census_foreign_latest_bn` | 14.7 |
| `pci_rank_3004_latest` | 497 |
| `pci_rank_3002_latest` | 65 |
| `pci_3002_2003` | 0.46 |
| `pci_3002_latest` | 1.28 |
| `pci_rank_2937_latest` | 33 |
| `pci_rank_2208_latest` | 913 |
| `world_3002_growth_x` | 17.5 |
| `irl_2937_world_share_pct_latest` | 50.0 |
| `dom_9018_rca_latest` | 19.7 |
| `ps_nodes` | 865 |
| `ps_goods` | 1243 |
| `ps_edges` | 4316 |

### P2.10 Pipeline runner and validation
- `scripts/run_pipeline.py` runs 01, 02, 04 (skipping a download when its raw files exist, unless `--refresh`), then 05 and 06.
- `scripts/06_validate_web_data.py` checks every JSON file in `web/public/data/`:
  - it exists and parses
  - no NaN or Infinity
  - years are integers
  - values are ≥ 0
  - totals are consistent (P2.3, P2.7)
  - total size ≤ 6 MB
  - It exits non-zero on failure.
- Update `README.md` with the pipeline command.

**Accept:** `$PY scripts/run_pipeline.py` passes end to end, and `$PY -m pytest -q` passes.

---

## Phase 3: Web app scaffold (`web/`)

### P3.1 Scaffold
- Run `npm create vite@latest web -- --template react-ts`. If it prompts interactively or fails, create the files by hand: `package.json`, `vite.config.ts`, `tsconfig*.json`, `index.html`, `src/main.tsx`, `src/App.tsx`.
- Set `base: './'` in `vite.config.ts`, so the build works from any folder and on GitHub Pages.
- Dependencies: `npm i d3 scrollama`.
- Dev dependencies: `npm i -D @types/d3 vitest jsdom @playwright/test`. Keep the ESLint config from the template.
- Run `npx playwright install chromium`.
- Scripts in `package.json`:
  ```
  "dev": "vite", "build": "tsc -b && vite build", "preview": "vite preview --port 4173 --strictPort",
  "test": "vitest run", "test:e2e": "playwright test", "lint": "eslint ."
  ```

**Accept:** `npm run build` and `npm run test` succeed. Add one trivial test if there are none yet.

### P3.2 Shell, styles, routing
- `src/styles/tokens.css`: CSS variables from REQUIREMENTS §9. Load the fonts from Google Fonts in `index.html`.
- Layout: a sticky top nav (Story · Explore · About the data · About the project), with sections in one page.
- Hash routing in `src/lib/route.ts`, with no router library. Support `#story/c3` and `#explore/3002`.
- A footer with short sources and a "Prototype, October 2026" notice.

**Accept:** a Playwright smoke test: the page loads, the nav links scroll to their sections, and there are no console errors.

### P3.3 Data layer
- `src/lib/types.ts`: TypeScript types matching every JSON contract in Phase 2.
- `src/lib/data.ts`: typed `load<T>(name)` using `fetch(import.meta.env.BASE_URL + 'data/' + name)`, with an in-memory cache.
- Hooks `useData(name)` return `{data, error, loading}`.
- Missing files resolve to `{error: 'not available'}`, so charts can show their empty state.
- Lazy-load the explorer files (`product_space`, `pci`, `destinations`, `peers`).

**Accept:** a vitest test with a mocked fetch covers the success path and the missing-file path.

### P3.4 Content and facts
- `src/content/chapters.json`:
  ```ts
  { chapters: { id, priority, title, period, steps: { text, graphic: { chart: "G1".."G10", state: {...} } }[], cards: string[], footnote }[] }
  ```
- `src/lib/facts.ts`: `fill(text, facts)` replaces `{key}`. An unknown key renders `[missing: key]` and logs `console.error`.
- `src/content/site.json` holds the nav labels, the about texts and the UI strings.
- **Write the chapter copy now** for all M chapters, following REQUIREMENTS §3/§7 and STORY_BEATS.

**Accept:** vitest checks:
- every placeholder resolves against `web/public/data/facts.json`
- word limits (headline ≤ 10, step ≤ 45, card ≤ 70, footnote ≤ 30)
- every card id exists in events.json

### P3.5 Chart kit
- `src/charts/` contains one component per graph (G1–G10), plus shared `Tooltip.tsx`, `DataTable.tsx`, `useSize.ts` (ResizeObserver), `ChartFrame.tsx` (title, source line, "Show data" toggle, empty/error state) and `palette.ts`.
- Pattern: React renders the `<svg>`. D3 provides scales, line/area generators, `d3.zoom` and `d3.forceSimulation` (for the beeswarm).
- Respect `matchMedia('(prefers-reduced-motion: reduce)')`.

**Accept:** each chart renders in a vitest + jsdom smoke test with fixture data, and renders the empty state with `data = undefined`.

---

## Phase 4: The story

### P4.0 Scrollytelling frame
- `src/story/Story.tsx` uses Scrollama with `offset: 0.6`.
- **Desktop ≥ 900 px:** a two-column layout. The sticky graphic (`position: sticky`) is on the right and the steps on the left.
- **Mobile:** the graphic sits above each step group.
- Track the current `{chapter, step}` and pass `graphic.state` to the chart.
- Add a chapter progress rail (dots labelled with years) and the history timeline (FR-3).
- Event cards open in a side panel on desktop and a bottom sheet on mobile. Esc closes them.

**Accept:** an e2e test scrolls through every step with no console errors, and the step state changes (assert on `data-active-step`).

### P4.1–P4.11 Chapters
Build them in this order:

| Task | Chapter | Main graph |
|---|---|---|
| P4.1 | C0 | G1 |
| P4.2 | C1 | G5 |
| P4.3 | C3 | G1 + G2 |
| P4.4 | C4 | G1 |
| P4.5 | C5 | G3 + G4 |
| P4.6 | C6 | G1 monthly |
| P4.7 | C8 | G1 monthly |
| P4.8 | C9 | G6 + G7 |
| P4.9 | C10 | G8 |
| P4.10 | C11 | G9 |
| P4.11 | C7 and C2 (S/C) | |

For each chapter:
1. Implement the graph states needed by its steps.
2. Hook up the cards.
3. Add the "What the data shows / can't show" footnote.
4. Write the e2e screenshot test, saving `docs/screenshots/<chapter>-desktop.png` and `<chapter>-mobile.png`.
5. Look at the screenshot (Read the PNG) and fix obvious visual problems: overlapping labels, empty charts, cut-off text.

**Accept per chapter:**
- the screenshots exist and you have inspected them
- the e2e test passes
- copy limits pass
- every number comes from facts

---

## Phase 5: Explorer

- **P5.1 Search:** a combobox over name, HS code and aliases. Keyboard navigable. A selection sets `#explore/<hs4>`.
- **P5.2 Product Space map (G9):**
  - Zoom and pan; click a node to zoom and highlight its neighbours; a year slider; a reset button.
  - PR nodes are sized by value and filled when RCA ≥ 1.
  - Use canvas if SVG drops below 30 fps (measure first; SVG is fine for 865 nodes).
- **P5.3 Product panel (G10 a–e):**
  - Header: name, HS4, sector chip, latest PR value, status badge.
  - A source and caveat line under each small multiple.
- **P5.4 Neighbours and peers:**
  - Neighbour products from the top edges, each with a "PR exports this" badge (value ≥ MIN in the latest year) and clickable.
  - Peer economies' RCA for the product (IRL, CHE, SGP, USA, DOM). Label DOM "regional neighbour".
- **P5.5 Entry points:** clicking a product in G3, G4, G8 or G9 in the story opens Explore with that product (FR-11).

**Accept:**
- e2e: `#explore/3002` shows "Serums and vaccines" with the 4 small multiples rendered.
- Search "insulin" → 3004.
- Clicking a neighbour changes the URL.
- Desktop and mobile screenshots are saved.

---

## Phase 6: About pages

- **P6.1 About the Data:**
  - Sources, with links and licences.
  - The two "exports" definitions.
  - Glossary (HS code, PCI, RCA, Product Space), each in ≤ 60 words of plain language.
  - Method.
  - Coverage table (from `coverage.json`).
  - Limitations: all 10 points from FINDINGS §4, rewritten for the public, each ≤ 50 words.
  - Download links to the JSON files.
  - The date the data was generated.
- **P6.2 About the Project:** text from the brief (partners and roles, team), motivation, prototype notice, and how to give feedback (placeholder email: the team's).

**Accept:** Playwright checks for headings and for ≥ 10 limitation items. Screenshots are saved.

---

## Phase 7: Quality

- **P7.1 Accessibility:**
  - Run keyboard-only navigation through the story and the explorer.
  - Charts have `aria-label`s and data tables.
  - Check focus styles and contrast.
  - Optional: `@axe-core/playwright`, with zero serious violations on the four sections.
- **P7.2 Responsive:** at 375×812 there's no horizontal scroll (an e2e check on `document.documentElement.scrollWidth`).
- **P7.3 Performance:** `web/dist` total size and data size are logged. Data is ≤ 6 MB. The story renders before the explorer data loads.
- **P7.4 Content audit:**
  - Re-read every chapter and card against STORY_BEATS and facts.
  - Remove any claim without a source.
  - Check for banned causal wording ("caused", "because of" applied to data trends).
  - Check the tone rules.
- **P7.5 Full check:** `run_pipeline.py`, `pytest`, `npm run lint`, `npm run build`, `npm run test`, `npm run test:e2e`. Everything passes.

**Accept:** all commands pass, and the screenshots are up to date.

---

## Phase 8: Handover

- **P8.1:** write `docs/MORNING_REPORT.md` for the team, in ≤ 1 page of bullets:
  - What was built (with screenshot file names).
  - How to view it: `cd web && npm run build && npm run preview`, then open http://localhost:4173.
  - What is verified, and how.
  - What was skipped or BLOCKED, and why.
  - Data coverage.
  - Deviations from the expected facts.
  - The open questions for the project lead (REQUIREMENTS §11).
  - The top 5 next steps.
- **P8.2:** update `README.md` (how to run everything), make the final commit, and add the line `ALL PHASES COMPLETE` at the top of `PROGRESS.md`.

---

## Stretch (only after ALL PHASES COMPLETE; work top-down until the runner stops)

| Task | What |
|---|---|
| S1 | **Presentation mode** `#present`: click or arrow-key through the story steps full-screen, like Umlage's `?steps`, for the meeting with the project lead. |
| S2 | G7 world map with flow lines from PR (`world-atlas` + `topojson-client`, d3-geo), with the year slider. |
| S3 | IEPR Exhibits 4 and 10 (if P1.3's postback failed): retry once with a different parsing approach. If they work, add a "Where it goes, incl. U.S. mainland" toggle. |
| S4 | HS6 detail for 3002, 3004 and 2937 from Census (`COMM_LVL=HS6`), shown as an "inside this product" mini-list in the panel (insulin = 300431). |
| S5 | Spanish toggle skeleton (FR-12). |
| S6 | Lighthouse-style polish: font loading, image-free hero, meta tags, social preview text. |
| S7 | GitHub Pages readiness: a `deploy` script that builds to `docs/site/`. **Do not push.** |
| S8 | More beats: verify the Jones Act via GAO and the Hurricane Maria and TCJA dates. Add them if verified. |

Log each stretch item in PROGRESS.md like any other task.
