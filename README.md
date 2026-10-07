# Puerto Rico export complexity: data pipeline (first draft)

**Building the prototype with an AI agent?** Start with `START_HERE.md` (for humans) and `CLAUDE.md` (for the agent). The other agent files are `REQUIREMENTS.md`, `INSTRUCTIONS.md`, `PROGRESS.md` and `docs/STORY_BEATS.md`.

These are starter scripts for the Data Wise project, meant to go into the team's GitHub repo.

```
pip install -r requirements.txt
python scripts/01_download_atlas.py        # world trade, PCI, Product Space, peer economies (no key)
set CENSUS_API_KEY=...                     # Windows (mac/linux: export CENSUS_API_KEY=...)
python scripts/02_download_census_pr.py    # Puerto Rico exports by HS4 x destination (free key)
python scripts/03_explore.py               # prints a first exploration report
python -m pytest tests -q                  # 6 tests, which check the analysis logic
```

| Script | Source | Status (7 Oct 2026) |
|---|---|---|
| 01_download_atlas.py | Atlas GraphQL API + Dataverse | Every query string was run live in a browser and works. The Python file itself hasn't been run yet, because the cloud workspace had no network access to the Atlas. |
| 02_download_census_pr.py | Census API `statehs` | **Not tested.** It needs an API key, which nobody has requested yet. The query follows the Census documentation. |
| 03_explore.py | Local CSVs | Tested end-to-end on fake inputs with the real column layout. The 6 unit tests pass. |

Output goes to `data/raw/...`, which is gitignored. Don't commit large raw files.

`tests/fixtures/swiss_exportsPCI.csv` comes from the project lead's Swiss prototype (public GitHub repository; link in the team's notes). The tests use it to check that our RCA follows the Atlas RCA.
