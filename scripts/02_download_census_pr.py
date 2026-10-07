"""Download Puerto Rico's product-level exports from the U.S. Census Bureau API.

Endpoint: timeseries/intltrade/exports/statehs  (state of origin of movement = PR)
Output:   data/raw/census/pr_exports_hs4_by_country.csv
          columns: year, hs4, hs4_desc, cty_code, cty_name, summary_lvl, value_usd

IMPORTANT
- Needs a free API key: https://api.census.gov/data/key_signup.html
  then set it:  export CENSUS_API_KEY=...   (Windows: set CENSUS_API_KEY=...)
- These are exports to FOREIGN countries only. Shipments from Puerto Rico to the
  U.S. mainland are not "exports" in this dataset (they are in Census FT895 and in
  the PR Institute of Statistics data). See FINDINGS.md.
- HS codes follow the HS version in force each year (HS2012/2017/2022), not HS92.
- Not yet run against the live API (no key during setup) -> check the first run.
"""
import os
import sys
from pathlib import Path

import pandas as pd
import requests

URL = "https://api.census.gov/data/timeseries/intltrade/exports/statehs"
OUT = Path(__file__).resolve().parents[1] / "data" / "raw" / "census"
FIELDS = "CTY_CODE,CTY_NAME,E_COMMODITY,E_COMMODITY_SDESC,ALL_VAL_YR,SUMMARY_LVL"
YEARS = range(2013, 2026)  # earliest year documented in the API examples is 2013; try earlier if needed


def fetch_year(year: int, key: str) -> pd.DataFrame:
    """Year-to-date value in December = annual total."""
    params = {"get": FIELDS, "STATE": "PR", "COMM_LVL": "HS4", "time": f"{year}-12", "key": key}
    r = requests.get(URL, params=params, timeout=300)
    if r.status_code == 204:  # Census returns 204 when a query has no rows
        raise RuntimeError(f"No data for {year} (204). Check the year range.")
    r.raise_for_status()
    rows = r.json()
    df = pd.DataFrame(rows[1:], columns=rows[0])
    return pd.DataFrame({
        "year": year,
        "hs4": df["E_COMMODITY"].str.zfill(4),
        "hs4_desc": df["E_COMMODITY_SDESC"],
        "cty_code": df["CTY_CODE"],
        "cty_name": df["CTY_NAME"],
        "summary_lvl": df["SUMMARY_LVL"],  # DET = single country, CGP = country group
        "value_usd": pd.to_numeric(df["ALL_VAL_YR"]),
    })


def main() -> None:
    key = os.environ.get("CENSUS_API_KEY")
    if not key:
        sys.exit("CENSUS_API_KEY is not set. Get a free key: https://api.census.gov/data/key_signup.html")
    OUT.mkdir(parents=True, exist_ok=True)
    frames, failed = [], []
    for y in YEARS:
        try:
            frames.append(fetch_year(y, key))
            print(f"  {y}: {len(frames[-1])} rows")
        except Exception as e:  # keep going, but report every failed year at the end
            failed.append((y, str(e)[:200]))
    if frames:
        pd.concat(frames).to_csv(OUT / "pr_exports_hs4_by_country.csv", index=False)
    if failed:
        print("FAILED YEARS (data incomplete):")
        for y, err in failed:
            print(f"  {y}: {err}")
        sys.exit(1)
    print(f"Done -> {OUT}")


if __name__ == "__main__":
    main()
