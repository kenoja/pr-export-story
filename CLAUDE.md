# CLAUDE.md: start here (agent entry point)

**Project:** *Puerto Rico's Export Complexity: Making Economic Opportunity Visible*. A Data Wise (University of Groningen) student project with Northeastern University and V2A (San Juan).

You are building a **story-led, interactive website prototype** about Puerto Rico's export history (laws, events, products) with a product explorer at the end, plus the data pipeline behind it.

## Read in this order
1. `CLAUDE.md`: rules and the folder map (this file).
2. `PROGRESS.md`: the task checklist and log. **Your next task is the first unchecked, non-BLOCKED item.**
3. `INSTRUCTIONS.md`: how to do each task, with acceptance checks.
4. `REQUIREMENTS.md`: what to build (chapters, graphs, rules).
5. `docs/STORY_BEATS.md`: the **only** allowed source for historical facts.
6. `FINDINGS.md`: background research on the data sources and limitations. Read-only.
7. `docs/DECISIONS.md`: decisions already made. Add yours here.

## Folder map

```
Puerto Rico/                      (project root = git repo)
├── CLAUDE.md                     this file
├── PROGRESS.md                   task checklist + iteration log (you update it)
├── INSTRUCTIONS.md               build manual (read-only unless a step is wrong; log any change)
├── REQUIREMENTS.md               product requirements (read-only)
├── FINDINGS.md                   research baseline (read-only)
├── README.md                     human-facing how-to-run
├── requirements.txt              Python deps
├── run_overnight.ps1             runner that calls you in a loop (don't edit while running)
├── prompts/iteration.md          the prompt each loop iteration receives
├── agent-settings.json           permissions, passed by the runner via --settings (don't loosen them)
├── docs/
│   ├── STORY_BEATS.md            verified facts + sources for the copy
│   ├── DECISIONS.md              decision log (append)
│   ├── MORNING_REPORT.md         you write this at the end (P8.1)
│   └── screenshots/              Playwright screenshots (you create)
├── scripts/                      Python pipeline
│   ├── 01_download_atlas.py      Atlas GraphQL + Dataverse → data/raw/atlas
│   ├── 02_download_census_pr.py  Census statehs (needs env CENSUS_API_KEY) → data/raw/census
│   ├── 03_explore.py             console exploration report
│   ├── 04_download_iepr.py       (you create) IEPR totals → data/raw/iepr
│   ├── transform.py              (you create) pure functions, tested
│   ├── 05_build_web_data.py      (you create) raw → data/processed + web/public/data
│   ├── 06_validate_web_data.py   (you create) data contract checks
│   └── run_pipeline.py           (you create) runs everything
├── tests/                        pytest (+ fixtures/)
├── data/
│   ├── raw/                      downloads (gitignored, never edit by hand)
│   └── processed/                small JSON outputs (committed)
├── logs/                         runner logs (gitignored)
└── web/                          (you create) Vite + React + TS + D3
    ├── public/data/              JSON the site loads (written by 05)
    ├── src/
    │   ├── charts/               G1–G10, one file each + shared kit
    │   ├── story/                Story.tsx, chapters, cards, timeline
    │   ├── explore/              Explorer, search, product panel
    │   ├── about/                About the Data / About the Project
    │   ├── content/              chapters.json, events.json, site.json, aliases.json
    │   ├── lib/                  data loading, types, facts, route
    │   └── styles/               tokens.css, global.css
    └── tests/                    Playwright e2e (+ vitest specs next to code)
```

## Commands (`$PY` = `.venv/Scripts/python.exe` on Windows, `.venv/bin/python` on Linux/cloud)

**Where am I running?** If `uname` prints `Linux`, you are in a Claude Code **cloud session** (Ubuntu VM). Otherwise you're on the team's Windows laptop (Git Bash).

| Purpose | Command |
|---|---|
| Python deps | `python -m venv .venv && $PY -m pip install -r requirements.txt` |
| Full data pipeline | `$PY scripts/run_pipeline.py` (add `--refresh` to re-download) |
| Python tests | `$PY -m pytest -q` |
| Web install | `cd web && npm install` |
| Web build | `cd web && npm run build` |
| Web unit tests | `cd web && npm run test` |
| Web e2e + screenshots | `cd web && npm run test:e2e` (Playwright starts the preview server itself) |
| Lint | `cd web && npm run lint` |

## Rules (non-negotiable)

**Data and facts**
1. **Never fabricate data or facts.**
   - Every number on screen comes from `web/public/data/*.json`, computed by the pipeline. Copy uses `{fact_key}` placeholders.
   - Every historical claim comes from `docs/STORY_BEATS.md` with its source.
   - If data is missing, show the "not available yet" state and log it.
2. **Label what "exports" means** on every chart: Census = foreign destinations only; IEPR = all shipments incl. the U.S. mainland.
3. **Separate data from interpretation.** No causal claims the data can't support, and no recommendations. Opportunities are "possibilities to investigate".
4. **Secrets and privacy:** never print, log, commit or write `CENSUS_API_KEY` anywhere. Read it only from the environment. Never write personal names or email addresses (team members, partners, supervisors) into any file, code comment or commit message: use roles such as *project lead*, *team*, *partner organisation*. Historical public figures cited in STORY_BEATS are fine. Never change git `user.name` / `user.email`.

**Unattended operation** (nobody is awake)
5. **Never ask questions** (you can't get answers). Choose the default from REQUIREMENTS §11 or the simplest reasonable option, and write it in `docs/DECISIONS.md` (date, decision, why, how to change it).
6. **Stay inside this folder.**
   - Don't touch files outside the project root.
   - Don't delete user files. You may delete generated build output (`web/dist`, `test-results`).
   - **Laptop:** never `git push`. **Cloud session:** push only to the session's own working branch (never to `main`), after every task, so no work is lost if the session ends.
   - Never change global git config, and never install global packages except `npx playwright install chromium` (in the cloud, `npx playwright install --with-deps chromium`).
7. **No long-running processes.** Don't leave dev servers running. Use `npm run build` and Playwright's `webServer`. Time out any command that could hang.
8. **Time-box:** one iteration = the next task (or a few small ones), ≤ ~60 minutes of work. Then update PROGRESS.md, commit and finish your reply. The runner starts a fresh iteration.
9. **Blocked?** Make two genuine attempts. Then mark the task `BLOCKED: <reason> | fallback: <what you did>` in PROGRESS.md, commit, and move on to the next task.

**Engineering** (adapted from the team's 12-rule template)
10. **Think before coding:** state assumptions in DECISIONS.md when they matter.
11. **Simplicity first:** the minimum code that meets the acceptance checks. No speculative features, no abstractions for single use.
12. **Surgical changes:** touch only what the task needs and match the existing style. Don't refactor working code unless a task says so.
13. **Goal-driven:** every task has acceptance checks. Loop until they pass, or mark BLOCKED.
14. **If code can answer, code answers.** Compute numbers, word counts and coverage with scripts. Never estimate them in prose.
15. **Read before you write:** check existing modules, types and tests before adding new ones.
16. **Tests encode intent:** each test has a one-line comment saying *why* the behaviour matters to the story or the data integrity.
17. **Surface conflicts:** if two instructions conflict, follow the more specific one (INSTRUCTIONS > REQUIREMENTS > this file's defaults) and log the conflict in DECISIONS.md.
18. **Fail loud:** never write "done" or "tests pass" if anything was skipped. Log exactly what was skipped.
19. **Token budget** (rule 6 of the template, adapted): the 4k-token per-task budget is suspended for this unattended build, by request. Instead, keep each iteration focused on one task and don't re-read large files you don't need.

## Conventions

- **Python:** 3.10+, pandas, `requests` with timeouts and retries, type hints, pure functions in `transform.py`, I/O only in the numbered scripts. Paths come from `Path(__file__).resolve().parents[1]`.
- **TypeScript:** strict mode, function components, no `any` in data types. One chart per file in `src/charts/`. React renders the SVG, D3 does the math. CSS variables from `tokens.css`. No inline user-facing strings (use `src/content/*.json`).
- **Copy:** limits and tone per REQUIREMENTS §3/§7. English only for now.
- **Commits:** one per task, `"<task id>: <what> (<what was verified>)"`, e.g. `P4.3: chapter C3 Section 936 (e2e + screenshots ok)`.
- **PROGRESS.md log line:** `- 2026-10-08 02:14 UTC | P4.3 | done | built G2 sector chart + C3 copy; e2e ok; screenshot inspected | next: P4.4`.

## Definition of done for any task
- Acceptance checks from INSTRUCTIONS.md pass. Re-run them; don't assume.
- Tests are added or updated where the task says so.
- PROGRESS.md is ticked and a log line is added. DECISIONS.md is updated if you decided something.
- A git commit is made.
