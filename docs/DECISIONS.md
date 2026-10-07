# DECISIONS

Append-only log. Format: **date · decision · why · how to change it**.

## Made before the overnight run (7 Oct 2026)
- **2026-10-07 · Narrative structure: "martini glass".** Chronological, scroll-driven story chapters first, then a free product explorer. · The team wants a story through PR's export history. The project lead wants products as entry points, and "not too many filters at the start". · REQUIREMENTS §2–3.
- **2026-10-07 · Two definitions of exports, both labelled.** Totals come from IEPR (all shipments incl. the U.S. mainland). Product and destination detail comes from the Census (foreign only). · Census foreign was $14.7B in 2025 vs IEPR $62.5B, and the project lead hasn't decided yet. · `web/src/config.ts`.
- **2026-10-07 · Tech: Vite + React + TypeScript + D3, static site.** · Matches the Umlage piece the project lead liked (React + D3) and needs no backend. · —
- **2026-10-07 · HS4 product level.** HS6 is a stretch goal (S4). · PCI and the Product Space exist at HS4. · INSTRUCTIONS S4.
- **2026-10-07 · "Neighbors are exporting" is ambiguous, so build both.** Product Space neighbours (with "PR exports this" badges) and peer economies including the Dominican Republic. · Ask the project lead on 13 Oct. · Explorer panel.
- **2026-10-07 · English only, i18n-ready.** · Prototype scope. · `web/src/content/*.json`.
- **2026-10-07 · The 4k-token per-task budget is suspended for this unattended build** (by request). Iterations are time-boxed instead. · CLAUDE.md rule 19.

## Environment
- 2026-10-07 · P0.1 environment (cloud session, Linux): Python 3.13.16, Node v22.22.0 (≥ 20.19 ok), npm 10.9.4, git 2.43.0. CENSUS_API_KEY set: True (value never printed). Python is `.venv/bin/python`.

## Agent decisions
(append below)
- **2026-10-07 · P1.2 Census coverage is 2010–2025 only.** The `statehs` API returns HTTP 204 for 2002–2009 (probed all of them). Product × destination charts therefore start in 2010; earlier years render "not available yet". · Recorded in `data/raw/census/coverage.json`. · Rerun `02_download_census_pr.py` if Census adds years.
- **2026-10-07 · P1.2 sanity check FAILED to match the published figure (not resolved).** For 2025 the API's DET rows excluding `cty_code == "-"` sum to $21,791.6M, vs $14,702.4M published (origin-of-movement total): +48.2%, outside the ±3% tolerance. The per-country sum equals the API's own "TOTAL FOR ALL COUNTRIES" rows and the HS2-level total (also $21,791.6M), so the file is internally consistent and we did not double count. Cause unknown (likely a different basis between the API and the published exhibit; not verified). Second attempt (HS2 query) gave the same total. · We do **not** rescale or "correct" the data. Anything that shows Census numbers must say they are Census API `statehs` values, and the P2.9 cross-check table must list this gap. Treat Census absolute levels as unverified; shares and ranks are less sensitive. · Resolve by comparing with the Census State Trade exhibit (FINDINGS links) or asking the project lead.
- **2026-10-07 · P1.3 IEPR Exhibits 4 and 10 work via postback.** One POST each (hidden fields + `__EVENTTARGET`, dropdown values `ftrade_e_hs_s`, `ftrade_e_cty`) returns the full tables, parsed to `data/raw/iepr/exhibit4_monthly.csv` (100 HTS chapters) and `exhibit10_monthly.csv` (235 rows incl. continents, `United States`, `Total`), long format, 2002-07..2026-07. S3 (U.S.-mainland toggle) therefore has data. · Data go to 2026-07, so 2026 is a partial year: charts must label it so. Exhibit 1 yearly sums: 2003 $55.89B, 2016 $72.35B (max), 2025 $62.48B (all within ±$0.2B of the targets). · `scripts/04_download_iepr.py`.
- **2026-10-07 · Cross-check hint for the Census gap.** IEPR Exhibit 10 for 2025: total $62.48B, United States $46.84B, so non-U.S. = $15.64B, close to the *published* Census foreign total ($14.70B) and far from the API sum ($21.79B, see P1.2). Not conclusive (different agencies, definitions); recorded for P2.9.
- **2026-10-07 · CKAN API** `datos.estadisticas.pr` tried once (P1.3 "could"): unreachable (curl status 000, no response); skipped.

