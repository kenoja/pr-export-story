"""Download Harvard Growth Lab Atlas data needed for the Puerto Rico project.

Outputs (in data/raw/atlas/):
  products_hs92.csv          HS92 4-digit product list (code, name, sector, goods/services)
  products_hs12.csv          HS2012 4-digit product list (same columns)
  product_year_hs92.csv      world export value + PCI per product per year (1995-2024)
  product_year_hs12.csv      same in HS2012 (2012-2024) -> closer to Census codes
  peers_hs92.csv             export value / RCA / market share for peer economies
  top_edges_hs92.csv         Product Space: top 3-5 links per product (Dataverse, CC0)
  umap_layout_hs92.csv       Product Space: x/y position + cluster per product (Dataverse, CC0)

Source: https://atlas.hks.harvard.edu/api/graphql (no key; keep <=120 requests/min,
see https://atlas.hks.harvard.edu/llms.txt) and Dataverse doi:10.7910/DVN/FCDZBN.
Puerto Rico itself is NOT in the Atlas; PR export data comes from 02_download_census_pr.py.
"""
import time
from pathlib import Path

import pandas as pd
import requests

API = "https://atlas.hks.harvard.edu/api/graphql"
DATAVERSE = "https://dataverse.harvard.edu/api/access/datafile/{}"
HEADERS = {"User-Agent": "RUG Data Wise student project (Puerto Rico export complexity)"}
OUT = Path(__file__).resolve().parents[1] / "data" / "raw" / "atlas"

# Economies to compare Puerto Rico with (Atlas uses ISO numeric ids).
PEERS = {"IRL": 372, "SGP": 702, "CHE": 756, "USA": 840, "DOM": 214}
# Dataverse file ids, listed by the Atlas `downloadsTable` query (checked Oct 2026).
PRODUCT_SPACE_FILES = {"top_edges_hs92.csv": 13438220, "umap_layout_hs92.csv": 13438222}


def gql(query: str) -> list:
    """Run one GraphQL query and return the first field of `data`. Fails loud on errors."""
    r = requests.post(API, json={"query": query}, headers=HEADERS, timeout=120)
    r.raise_for_status()
    body = r.json()
    if body.get("errors"):
        raise RuntimeError(f"Atlas API error: {body['errors']}")
    time.sleep(0.6)  # stay well below 120 requests/minute
    return next(iter(body["data"].values()))


def products(field: str) -> pd.DataFrame:
    """field = productHs92 or productHs12. productType is 'good' or 'service'."""
    rows = gql(f"{{ {field}(productLevel:4) {{ productId code nameShortEn productType "
               "naturalResource greenProduct topParent { nameShortEn } } }")
    return pd.json_normalize(rows).rename(columns={"topParent.nameShortEn": "sector"})


def product_year(cls: str, years: range) -> pd.DataFrame:
    frames = []
    for y in years:
        rows = gql(f"{{ productYear(productClass:{cls}, productLevel:4, yearMin:{y}, yearMax:{y}) "
                   "{ productId year exportValue pci } }")
        frames.append(pd.DataFrame(rows))
        print(f"  {cls} {y}: {len(rows)} products")
    return pd.concat(frames, ignore_index=True)


def peers(years: range) -> pd.DataFrame:
    frames = []
    for iso, cid in PEERS.items():
        rows = gql(f"{{ countryProductYear(productClass:HS92, productLevel:4, countryId:{cid}, "
                   f"yearMin:{years.start}, yearMax:{years.stop - 1}) "
                   "{ productId year exportValue exportRca globalMarketShare } }")
        frames.append(pd.DataFrame(rows).assign(iso3=iso))
        print(f"  peer {iso}: {len(rows)} rows")
    return pd.concat(frames, ignore_index=True)


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    print("Products ...")
    products("productHs92").to_csv(OUT / "products_hs92.csv", index=False)
    products("productHs12").to_csv(OUT / "products_hs12.csv", index=False)
    print("World trade + PCI per product/year ...")
    product_year("HS92", range(1995, 2025)).to_csv(OUT / "product_year_hs92.csv", index=False)
    product_year("HS12", range(2012, 2025)).to_csv(OUT / "product_year_hs12.csv", index=False)
    print("Peer economies ...")
    peers(range(2002, 2025)).to_csv(OUT / "peers_hs92.csv", index=False)
    print("Product Space (Dataverse) ...")
    for name, fid in PRODUCT_SPACE_FILES.items():
        r = requests.get(DATAVERSE.format(fid), headers=HEADERS, timeout=120)
        r.raise_for_status()
        (OUT / name).write_bytes(r.content)
    print(f"Done -> {OUT}")


if __name__ == "__main__":
    main()
