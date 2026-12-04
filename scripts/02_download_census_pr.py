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
- Years with no data are listed in coverage.json (unavailable_years).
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
YEARS = range(2002, 2026)  # probe from 2002; years the API has no data for are recorded as unavailable


class NoData(Exception):
    """The API has no data for this year (not an error)."""


def fetch_year(year: int, key: str) -> pd.DataFrame:
    """Year-to-date value in December = annual total."""
    params = {"get": FIELDS, "STATE": "PR", "COMM_LVL": "HS4", "time": f"{year}-12", "key": key}
    r = None
    for attempt in range(3):  # retry 5xx / network errors with backoff
        try:
            r = requests.get(URL, params=params, timeout=300)
        except requests.RequestException as e:
            # never echo the exception text: it contains the request URL (and the key)
            if attempt == 2:
                raise RuntimeError(f"{year}: network error {type(e).__name__}") from None
            time.sleep(2 ** (attempt + 1))
            continue
        if r.status_code >= 500 and attempt < 2:
            time.sleep(2 ** (attempt + 1))
            continue
        break
    if r.status_code == 204:  # Census returns 204 when a query has no rows
        raise NoData("HTTP 204")
    if r.status_code == 400 and "time" in r.text.lower():  # unknown time period
        raise NoData(f"HTTP 400: {r.text[:120]}")
    if r.status_code != 200:
        raise RuntimeError(f"{year}: HTTP {r.status_code} {r.text[:150]}")
    try:
        rows = r.json()
    except ValueError:
        raise NoData("empty or non-JSON body") from None
    if len(rows) < 2:
        raise NoData("empty result")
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


def fetch_hs6_totals(year: int, key: str) -> pd.DataFrame:
    """HS6 detail for one year, all-country totals only (S4: 'inside this product' lists)."""
    params = {"get": "E_COMMODITY,E_COMMODITY_SDESC,ALL_VAL_YR", "STATE": "PR", "COMM_LVL": "HS6", "time": f"{year}-12", "CTY_CODE": "-", "key": key}
    r = requests.get(URL, params=params, timeout=300)
    if r.status_code != 200:
        raise RuntimeError(f"HS6 {year}: HTTP {r.status_code}")
    rows = r.json()
    df = pd.DataFrame(rows[1:], columns=rows[0])
    return pd.DataFrame({"year": year, "hs6": df["E_COMMODITY"], "hs6_desc": df["E_COMMODITY_SDESC"], "value_usd": pd.to_numeric(df["ALL_VAL_YR"])})


def main() -> None:
    key = os.environ.get("CENSUS_API_KEY")
    if not key:
        sys.exit("CENSUS_API_KEY is not set. Get a free key: https://api.census.gov/data/key_signup.html")
    OUT.mkdir(parents=True, exist_ok=True)
    frames, failed, unavailable = [], [], []
    for y in YEARS:
        try:
            frames.append(fetch_year(y, key))
            print(f"  {y}: {len(frames[-1])} rows")
        except NoData as e:
            unavailable.append(y)
            print(f"  {y}: unavailable ({e})")
        except Exception as e:  # keep going, but report every failed year at the end
            failed.append((y, str(e)[:200].replace(key, "***")))
    if frames:
        pd.concat(frames).to_csv(OUT / "pr_exports_hs4_by_country.csv", index=False)
    available = [int(f["year"].iloc[0]) for f in frames]
    if available:
        try:
            h6 = fetch_hs6_totals(max(available), key)
            h6.to_csv(OUT / "pr_exports_hs6_total_latest.csv", index=False)
            print(f"  HS6 totals {max(available)}: {len(h6)} rows")
        except Exception as e:  # optional detail: say so, keep going
            print(f"  HS6 totals skipped: {str(e)[:100].replace(key, '***')}")
    (OUT / "coverage.json").write_text(json.dumps(
        {"available_years": available, "unavailable_years": unavailable,
         "failed_years": [y for y, _ in failed]}, indent=2))
    if failed:
        print("FAILED YEARS (data incomplete):")
        for y, err in failed:
            print(f"  {y}: {err}")
        sys.exit(1)
    print(f"Done -> {OUT}")


if __name__ == "__main__":
    main()
