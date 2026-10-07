# START HERE: let the agent build the prototype overnight

**Total time for you tonight: about 45 minutes**, most of it installs you only do once.

All commands are typed in **PowerShell** (the Windows terminal).

## A. Install the tools (once, about 25 min)

| # | What | Where | Check it works |
|---|---|---|---|
| 1 | **Git for Windows** (lets the agent use Bash and git). Accept the defaults. | https://git-scm.com/downloads/win | `git --version` |
| 2 | **Node.js LTS** (v24 or newer; builds the website) | https://nodejs.org | `node --version` |
| 3 | **Python 3.12+**. Tick **"Add python.exe to PATH"**. Skip this if `python --version` already shows 3.10 or newer. | https://www.python.org/downloads/windows/ | `python --version` |
| 4 | **Claude Code**: run the command below in PowerShell, then **close and reopen** PowerShell | — | `claude --version` |
| 5 | **VS Code extensions** (optional, for watching and for the morning): "Claude Code" (Anthropic), "Python" (Microsoft) | VS Code → Extensions | — |

Command for step 4 (official installer from the Claude Code docs):
```powershell
irm https://claude.ai/install.ps1 | iex
```

You need a Claude **Pro or Max** plan. The free plan doesn't include Claude Code.

## B. Prepare the project (about 15 min)

1. **Get the Census key.** Sign up at https://api.census.gov/data/key_signup.html (Organization: University of Groningen). **Click the activation link in the email**, or the key won't work.
2. **Open PowerShell in the project folder.** In File Explorer, open `Documents\RUG\Data Wise\Puerto Rico`, click the address bar, type `powershell` and press Enter.
3. **Log in and trust the folder:**
   - Type `claude` and log in in the browser.
   - When it asks whether to trust this folder, choose **Yes**.
   - Type `/status` to check that you're on your Pro or Max plan, then `/exit`.
4. **Smoke test** (about 5 min). This proves the data downloads work from your laptop:
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   .\.venv\Scripts\python.exe -m pytest tests -q            # expect: 6 passed
   .\.venv\Scripts\python.exe scripts\01_download_atlas.py  # expect: "Done -> ...data\raw\atlas"
   ```
   If the Atlas download fails, don't start the overnight run. Send me the error first.
5. **Make sure no API key is set:** run `echo $env:ANTHROPIC_API_KEY`. It must print nothing. If it shows a key, Claude Code would bill the API instead of your plan.
6. **Keep the laptop awake.** The runner script blocks normal sleep while it runs, but also:
   - Plug in the charger.
   - Keep the lid open, or set "When I close the lid" to **Do nothing** (Control Panel → Power Options → Choose what closing the lid does).
   - **Pause Windows Update for 1 day** (Settings → Windows Update), so it doesn't restart overnight.
7. **Check how usage is billed:** in claude.ai → Settings → Usage, check whether *extra usage / usage credits* is on. If it is, set a spending cap you're comfortable with. The runner never asks for extra usage, and when your plan's limit is reached it waits for the reset.

## C. Launch (2 min)

Use a **standalone PowerShell window** in the project folder (not VS Code's terminal, because closing VS Code would stop the run):

```powershell
$env:CENSUS_API_KEY = "PASTE-YOUR-KEY-HERE"
powershell -ExecutionPolicy Bypass -File .\run_overnight.ps1 -StopAt 08:00
```

- On a Max plan you can add `-Model opus`.
- **Wait for the first line** that looks like `Iteration 1 finished (exit=0) ITERATION SUMMARY: done=P0.1 ...`. That usually takes 5–15 minutes. Then go to sleep.
- If you see `exit=1` instead, open the newest file in `logs\` and read the last lines.

**What happens overnight:**
- Each iteration starts a fresh Claude Code run that reads `CLAUDE.md` and `PROGRESS.md`, does the next task, tests it, commits it, and logs it.
- When your usage limit hits, the runner waits 30 minutes and tries again.
- It stops at 08:00, when everything is done, or when you create a file called `STOP` in the folder.

## D. In the morning

1. Read `docs\MORNING_REPORT.md`. If it doesn't exist yet, the run didn't finish: read `PROGRESS.md` (ticked tasks, the **Blocked** section and the **Log**).
2. Look at `docs\screenshots\` for a quick visual.
3. **Open the site:**
   ```powershell
   cd web
   npm run build
   npm run preview
   ```
   Then open http://localhost:4173 in your browser.
4. **Not finished?** Run the same launch command again. The agent continues where it stopped.
5. **For the meeting with the project lead:** if stretch item S1 was built, open `http://localhost:4173/#present` to click through the story.

## Good to know

- Nothing is pushed to GitHub. All work is in local git commits (`git log` shows them).
- The Census key lives only in that PowerShell window. It's never written to a file.
- How far the agent gets in one night depends on your plan's limits: roughly, Pro gets the data pipeline plus a first part of the story, and Max gets much further. Starting the runner again the next night continues the work.
