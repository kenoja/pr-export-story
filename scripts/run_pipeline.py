"""Run the whole data pipeline: downloads (skipped when raw files exist unless --refresh), build, validate."""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
S = ROOT / "scripts"
RAW = ROOT / "data" / "raw"


def run(script: str) -> None:
    print(f"\n>>> {script}", flush=True)
    r = subprocess.run([sys.executable, str(S / script)], cwd=ROOT)
    if r.returncode != 0:
        sys.exit(f"{script} failed (exit {r.returncode})")


def main() -> None:
    refresh = "--refresh" in sys.argv
    steps = [("01_download_atlas.py", RAW / "atlas" / "product_year_hs92.csv"),
             ("02_download_census_pr.py", RAW / "census" / "pr_exports_hs4_by_country.csv"),
             ("04_download_iepr.py", RAW / "iepr" / "exhibit1_monthly.csv")]
    for script, marker in steps:
        if marker.exists() and not refresh:
            print(f"skip {script} (raw files exist; use --refresh to re-download)")
        else:
            run(script)
    run("05_build_web_data.py")
    run("06_validate_web_data.py")
    print("\nPipeline OK")


if __name__ == "__main__":
    main()
