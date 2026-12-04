# Puerto Rico export complexity: data pipeline (first draft)

**Building the prototype with an AI agent?** Start with `START_HERE.md` (for humans) and `CLAUDE.md` (for the agent). The other agent files are `REQUIREMENTS.md`, `INSTRUCTIONS.md`, `PROGRESS.md` and `docs/STORY_BEATS.md`.

These are starter scripts for the Data Wise project, meant to go into the team's GitHub repo.

```
python -m venv .venv && .venv/bin/python -m pip install -r requirements.txt   # Windows: .venv/Scripts/python.exe
export CENSUS_API_KEY=...                  # free key; Windows: set CENSUS_API_KEY=...
.venv/bin/python scripts/run_pipeline.py   # downloads (skipped if data/raw exists; --refresh re-downloads), builds, validates
.venv/bin/python -m pytest -q              # pipeline tests
```

| Script | Source / job |
|---|---|
| 01_download_atlas.py | Atlas GraphQL API + Dataverse: world trade, PCI, Product Space, peer economies (no key) |
| 02_download_census_pr.py | Census API `statehs`: PR exports by HS4 x destination, foreign only (needs the key). Years 2010-2025 are available |
| 03_explore.py | Console exploration report |
| 04_download_iepr.py | IEPR Comercio Externo: monthly totals incl. the U.S. mainland (Exhibit 1), plus Exhibits 4 and 10 |
| transform.py | Pure, tested functions |
| 05_build_web_data.py | raw -> `data/processed/*.json` and `web/public/data/*.json` |
| 06_validate_web_data.py | Data contract checks (exits non-zero on failure) |

Output goes to `data/raw/...`, which is gitignored. Don't commit large raw files.

`tests/fixtures/swiss_exportsPCI.csv` comes from the project lead's Swiss prototype (public GitHub repository; link in the team's notes). The tests use it to check that our RCA follows the Atlas RCA.

## The website (`web/`)

Vite + React + TypeScript + D3, static (no backend). Needs Node 20.19 or newer.

```
cd web
npm install
npm run build        # type-check + build to web/dist (base './', works from any folder)
npm run preview      # http://localhost:4173
npm run test         # vitest: copy limits, fact placeholders, data layer, chart logic
npm run test:e2e     # Playwright (starts the preview server itself); writes screenshots to ../docs/screenshots
npm run lint
npm run size         # dist and data size (data budget: 6 MB)
```

First time only: `npx playwright install chromium` (in the cloud: `--with-deps`). The site reads only the files in `web/public/data/`, which `scripts/run_pipeline.py` writes. Copy lives in `web/src/content/*.json`; every number in the copy is a `{fact_key}` that is filled from `facts.json`.

Hand-off notes are in `docs/MORNING_REPORT.md`; decisions in `docs/DECISIONS.md`.

