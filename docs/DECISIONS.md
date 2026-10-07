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
- 2026-10-07 · P0.1 · Cloud session (Linux, Ubuntu VM). Python 3.13.16, Node v22.22.0 (≥ 20.19 ok), npm 10.9.4, git 2.43.0. `CENSUS_API_KEY` set: True (value never printed). Chromium for Playwright is pre-installed at `/opt/pw-browsers`.

## Agent decisions
(append below)
- 2026-10-07 · P1.2 · `02_download_census_pr.py` now probes 2002–2025, records years with no data (204, empty body, unknown time) as "unavailable" in `data/raw/census/coverage.json`, retries network/5xx errors 3× with backoff, and fails loudly on 401/403. Error messages never include the request URL, because it contains the key. · INSTRUCTIONS P1.2 step 1. · Edit `YEARS` / `fetch_year` in the script.
- 2026-10-07 · Environment · The cloud session's network policy blocks every data host (Atlas, Dataverse, Census API, IEPR, Wikipedia); only package registries, GitHub and WebSearch work. P1.1 and P1.2 are marked BLOCKED. No data was invented. · Rule 9 (blocked after 2 attempts). · Allow the hosts in the environment's network settings, or run Phase 1 on the laptop.

