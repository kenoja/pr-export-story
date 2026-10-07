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
- Not yet run against the live API (network blocked in the build session) -> check the first run.
"""
import json
import os
import sys
import time
from pathlib import Path

import pandas as pd
import requests

URL = "https://api.census.gov/data/timeseries/intltrade/exports/statehs"
OUT = Path(__file__).resolve().parents[1] / "data" / "raw" / "census"
FIELDS = "CTY_CODE,CTY_NAME,E_COMMODITY,E_COMMODITY_SDESC,ALL_VAL_YR,SUMMARY_LVL"
YEARS = range(2002, 2026)  # probe every year; years without data are recorded in coverage.json


class NoData(Exception):
    """The API has no rows for this year (204, empty body, or an unknown-time error)."""


def get_with_retries(params: dict, tries: int = 3) -> requests.Response:
    """Retry 5xx and network errors with backoff; anything else is returned to the caller."""
    for attempt in range(tries):
        try:
            r = requests.get(URL, params=params, timeout=300)
            if r.status_code < 500:
                return r
            err = f"HTTP {r.status_code}"
        except requests.RequestException as e:
            err = type(e).__name__  # never include the URL: it contains the key
        if attempt < tries - 1:
            time.sleep(2 ** (attempt + 1))
    raise RuntimeError(f"Census API failed after {tries} tries ({err})")


def fetch_year(year: int, key: str) -> pd.DataFrame:
    """Year-to-date value in December = annual total. Raises NoData for a year without data."""
    params = {"get": FIELDS, "STATE": "PR", "COMM_LVL": "HS4", "time": f"{year}-12", "key": key}
    r = get_with_retries(params)
    if r.status_code == 204 or not r.text.strip():  # Census returns 204 when a query has no rows
        raise NoData("no rows (204 or empty body)")
    if r.status_code == 400 and "time" in r.text.lower():
        raise NoData("unknown time value")
    if r.status_code in (401, 403):
        raise RuntimeError(f"Census API rejected the key (HTTP {r.status_code})")
    r.raise_for_status()
    rows = r.json()
    if len(rows) < 2:
        raise NoData("header only")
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
    frames, unavailable = [], []
    for y in YEARS:
        try:
            frames.append(fetch_year(y, key))
            print(f"  {y}: {len(frames[-1])} rows")
        except NoData as e:
            unavailable.append({"year": y, "reason": str(e)})
            print(f"  {y}: unavailable ({e})")
    if not frames:
        sys.exit("Census API returned no data for any year.")
    pd.concat(frames).to_csv(OUT / "pr_exports_hs4_by_country.csv", index=False)
    coverage = {"available": [int(f.year.iloc[0]) for f in frames], "unavailable": unavailable}
    (OUT / "coverage.json").write_text(json.dumps(coverage, indent=1))
    print(f"Done -> {OUT}  (available {coverage['available'][0]}-{coverage['available'][-1]}, "
          f"{len(unavailable)} unavailable)")


if __name__ == "__main__":
    main()
