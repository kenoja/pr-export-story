"""First exploration of the downloaded data. Prints a plain-text report.

Run after 01_download_atlas.py (required) and 02_download_census_pr.py (optional).
The Puerto Rico part is skipped, loudly, when the Census file is missing.
"""
import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent))
from transform import FOCUS, MIN_VALUE, concentration, rca, top_destinations, trajectories  # noqa: E402,F401

RAW = Path(__file__).resolve().parents[1] / "data" / "raw"


# ---------- report ----------

def atlas_part():
    a = RAW / "atlas"
    prod = pd.read_csv(a / "products_hs92.csv", dtype={"code": str})
    py = pd.read_csv(a / "product_year_hs92.csv").merge(prod, on="productId")
    goods = py[py.productType == "good"]
    print("\n=== ATLAS (world) ===")
    print(f"HS92 4-digit products: {prod.code.nunique()} | years {py.year.min()}-{py.year.max()}")
    piv = goods.pivot_table(index="code", columns="year", values="pci")
    first, last = piv.columns.min(), piv.columns.max()
    print(f"PCI correlation {first} vs {last}: {piv[first].corr(piv[last]):.2f} "
          "(PCI is recomputed every year; compare ranks, not raw values)")
    focus = goods[goods.code.isin(FOCUS) & goods.year.isin([2003, 2013, 2024])]
    print("\nPCI and world exports of PR's focus products:")
    print(focus.pivot_table(index=["code", "nameShortEn"], columns="year",
                            values=["pci", "exportValue"]).round(2).to_string())

    layout = pd.read_csv(a / "umap_layout_hs92.csv", dtype={"product_hs92_code": str})
    edges = pd.read_csv(a / "top_edges_hs92.csv", dtype=str)
    print(f"\nProduct Space: {len(layout)} of {prod[prod.productType == 'good'].code.nunique()} "
          f"goods have a position; {len(edges)} links (only top links, for drawing)")
    for c in FOCUS:
        nb = set(edges.loc[edges.product_hs92_code_source == c, "product_hs92_code_target"]) | \
             set(edges.loc[edges.product_hs92_code_target == c, "product_hs92_code_source"])
        names = prod.set_index("code").loc[sorted(nb), "nameShortEn"].tolist() if nb else []
        print(f"  {c} neighbours: {names}")
    return goods


def pr_part(goods_world: pd.DataFrame):
    f = RAW / "census" / "pr_exports_hs4_by_country.csv"
    if not f.exists():
        print(f"\n!!! SKIPPED Puerto Rico part: {f} not found (run 02_download_census_pr.py)")
        return
    c = pd.read_csv(f, dtype={"hs4": str, "cty_code": str})
    det = c[(c.summary_lvl == "DET") & (c.cty_code != "-")]
    by_prod = det.groupby(["year", "hs4"], as_index=False)["value_usd"].sum() \
                 .rename(columns={"hs4": "product", "value_usd": "value"})
    print("\n=== PUERTO RICO (Census, foreign destinations only) ===")
    print(concentration(by_prod).round(3).to_string())
    y0, y1 = by_prod.year.min(), by_prod.year.max()
    t = trajectories(by_prod, y0, y1)
    print(f"\nTrajectories {y0}->{y1}:\n{t.status.value_counts().to_string()}")
    print("\nLargest products that disappeared:")
    print(t[t.status == "disappeared"].nlargest(10, "start_value").to_string())
    top = by_prod[by_prod.year == y1].nlargest(5, "value")["product"]
    for p in top:
        print(f"\nTop destinations {p} ({y1}):\n{top_destinations(c, p, y1).to_string(index=False)}")
    # RCA vs world (HS92 codes used as an approximation of the Census HS codes)
    w = goods_world[goods_world.year == y1].rename(columns={"code": "product", "exportValue": "value"})
    r = rca(by_prod[by_prod.year == y1], w)
    print(f"\nProducts with RCA > 1 in {y1}: {(r > 1).sum()}  (approximate: HS versions differ)")
    matched = by_prod[by_prod.year == y1]["product"].isin(w["product"])
    share = by_prod[by_prod.year == y1].loc[matched, "value"].sum() / by_prod[by_prod.year == y1]["value"].sum()
    print(f"Share of PR {y1} export value whose HS4 code exists in Atlas HS92: {share:.1%}")


if __name__ == "__main__":
    pr_part(atlas_part())
