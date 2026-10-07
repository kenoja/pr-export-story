<#
  run_overnight.ps1 - runs Claude Code unattended, one task per iteration, until the
  checklist in PROGRESS.md is complete, the StopAt time is reached, or you create a file named STOP.

  Start it from this folder in a normal PowerShell window (not inside VS Code, so closing VS Code
  doesn't kill it):
      powershell -ExecutionPolicy Bypass -File .\run_overnight.ps1 -StopAt 08:00

  Options:
      -StopAt 08:00            local time to stop starting new iterations (default: none)
      -MaxIterations 80        safety cap
      -Mode auto               permission mode: auto (recommended) or acceptEdits (fallback)
      -Model ""                optional model alias, e.g. opus or sonnet (default: your plan's default)
      -SleepOnLimitMinutes 30  wait time after a usage-limit message, then retry
      -MaxTurns 250            max agent turns per iteration
#>
param(
  [string]$StopAt = "",
  [int]$MaxIterations = 80,
  [ValidateSet("auto", "acceptEdits")] [string]$Mode = "auto",
  [string]$Model = "",
  [int]$SleepOnLimitMinutes = 30,
  [int]$MaxTurns = 250
)

$ErrorActionPreference = "Continue"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Set-Location -Path $PSScriptRoot
New-Item -ItemType Directory -Force -Path "logs" | Out-Null
$runnerLog = Join-Path "logs" "runner.log"

function Write-Log([string]$msg) {
  $line = "{0} | {1}" -f (Get-Date -Format "yyyy-MM-dd HH:mm:ss"), $msg
  Write-Host $line
  Add-Content -Path $runnerLog -Value $line -Encoding UTF8
}

# ---------- preflight ----------
if (-not (Get-Command claude -ErrorAction SilentlyContinue)) {
  Write-Host "ERROR: 'claude' not found. Install Claude Code first (see START_HERE.md)." -ForegroundColor Red; exit 1
}
& claude auth status *> $null
if ($LASTEXITCODE -ne 0) {
  Write-Host "ERROR: Claude Code is not logged in. Run 'claude' once in this folder and log in." -ForegroundColor Red; exit 1
}
if ($env:ANTHROPIC_API_KEY) {
  Write-Host "WARNING: ANTHROPIC_API_KEY is set. Claude Code would bill the API instead of your subscription." -ForegroundColor Yellow
  $answer = Read-Host "Continue anyway? (y/n)"
  if ($answer -ne "y") { exit 1 }
}
if (-not $env:CENSUS_API_KEY) {
  Write-Host "WARNING: CENSUS_API_KEY is not set in this window. Puerto Rico product data can't be downloaded." -ForegroundColor Yellow
  $answer = Read-Host "Continue without it? The agent will build everything else. (y/n)"
  if ($answer -ne "y") { exit 1 }
}
foreach ($tool in @("git", "node", "npm", "python")) {
  if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) {
    Write-Host "WARNING: '$tool' not found on PATH. See START_HERE.md." -ForegroundColor Yellow
  }
}
$stopTime = $null
if ($StopAt -ne "") {
  $stopTime = [datetime]::ParseExact($StopAt, "HH:mm", $null)
  if ($stopTime -lt (Get-Date)) { $stopTime = $stopTime.AddDays(1) }
  Write-Log "Will stop starting new iterations at $stopTime"
}

# ---------- keep the PC awake while this script runs ----------
Add-Type -Namespace Win32 -Name Power -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint esFlags);' -ErrorAction SilentlyContinue
[void][Win32.Power]::SetThreadExecutionState([uint32]2147483649)   # ES_CONTINUOUS (0x80000000) | ES_SYSTEM_REQUIRED (0x1)

# ---------- claude arguments ----------
$prompt = "Read prompts/iteration.md and follow it exactly."
$claudeArgs = @("-p", $prompt, "--permission-mode", $Mode, "--permission-prompts", "none",
                "--max-turns", "$MaxTurns", "--output-format", "text", "--settings", "agent-settings.json",
                "--disallowedTools", "Bash(git push *)", "PowerShell(git push *)")
if ($Model -ne "") { $claudeArgs += @("--model", $Model) }
if ($Mode -eq "acceptEdits") {
  # In acceptEdits mode, shell commands need explicit allow rules.
  $claudeArgs += @("--allowedTools",
    "Bash(python *)", "Bash(py *)", "Bash(.venv/Scripts/python.exe *)", "Bash(pip *)",
    "Bash(npm *)", "Bash(npx *)", "Bash(node *)", "Bash(cd *)",
    "Bash(git init *)", "Bash(git add *)", "Bash(git commit *)", "Bash(git status *)", "Bash(git diff *)", "Bash(git log *)", "Bash(git restore *)",
    "PowerShell(python *)", "PowerShell(npm *)", "PowerShell(npx *)", "PowerShell(git add *)", "PowerShell(git commit *)",
    "WebFetch", "WebSearch")
}

# Matched only when the run failed or produced almost no output, so that the agent merely
# *talking* about an API rate limit in a normal run doesn't trigger a 30-minute pause.
$limitPattern = "hit your [\w' ]*limit|usage limit|session limit|weekly limit|spend limit|usage credits|credit balance|rate limit|rate_limit|limit reached|limit will reset|resets|out of extra usage|overloaded|\b429\b"
$consecutiveFailures = 0
$waits = 0

try {
  for ($i = 1; $i -le $MaxIterations; $i++) {
    if (Test-Path "STOP") { Write-Log "STOP file found - stopping."; break }
    if ($stopTime -and (Get-Date) -ge $stopTime) { Write-Log "StopAt time reached - stopping."; break }

    $log = Join-Path "logs" ("iteration_{0:D3}_{1}.log" -f $i, (Get-Date -Format "HHmmss"))
    Write-Log "Iteration $i started (mode=$Mode)"
    $out = & claude @claudeArgs 2>&1 | Out-String
    $exit = $LASTEXITCODE
    Set-Content -Path $log -Value $out -Encoding UTF8

    $summary = ($out -split "`n" | Where-Object { $_ -match "ITERATION SUMMARY" } | Select-Object -Last 1)
    Write-Log ("Iteration $i finished (exit=$exit) " + $summary)

    if ($out -match "(?m)^\s*DONE\s*$") { Write-Log "Agent reports DONE - all tasks finished."; break }

    $isLimit = ($out -match $limitPattern) -and (($exit -ne 0) -or ($out.Length -lt 2000))
    if ($isLimit) {
      $waits++
      if ($waits -gt 48) { Write-Log "Too many limit waits - stopping."; break }
      Write-Log "Usage/rate limit detected - sleeping $SleepOnLimitMinutes minutes, then retrying."
      Start-Sleep -Seconds ($SleepOnLimitMinutes * 60)
      $i--   # a limit hit doesn't count as an iteration
      continue
    }
    if ($exit -ne 0) {
      $consecutiveFailures++
      Write-Log "Non-zero exit ($consecutiveFailures in a row). See $log"
      if ($out -match "unknown option") { Write-Log "Your Claude Code is too old - run 'claude update'."; break }
      if ($consecutiveFailures -ge 12) { Write-Log "12 failures in a row - stopping."; break }
      if ($consecutiveFailures % 3 -eq 0) {
        # several failures in a row: maybe a limit message we did not recognise - wait like a limit
        Write-Log "Several failures in a row - waiting $SleepOnLimitMinutes minutes."
        Start-Sleep -Seconds ($SleepOnLimitMinutes * 60)
      } else {
        Start-Sleep -Seconds 120
      }
    } else {
      $consecutiveFailures = 0
      Start-Sleep -Seconds 10
    }
  }
}
finally {
  [void][Win32.Power]::SetThreadExecutionState([uint32]2147483648)   # ES_CONTINUOUS only = normal sleep behaviour again
  Write-Log "Runner finished. Check PROGRESS.md and docs/MORNING_REPORT.md."
}
