"""Build every JSON file the website loads, from data/raw/ (written by scripts 01, 02, 04).

Writes compact JSON to BOTH data/processed/ and web/public/data/.
Foreign exports = Census (foreign destinations only). Totals = IEPR (all shipments incl. U.S. mainland).
"""
import datetime as dt
import json
import math
import sys
import time
from pathlib import Path

import pandas as pd
import requests

sys.path.insert(0, str(Path(__file__).resolve().parent))
from transform import (FOCUS, MIN_VALUE, annual_from_monthly, concentration, foreign_share, hs6_inside,  # noqa: E402
                       match_hs4, match_share_by_year, pci_ranks, rca, sector_totals, trajectories)

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "data" / "raw"
OUTS = [ROOT / "data" / "processed", ROOT / "web" / "public" / "data"]
ALIASES = ROOT / "web" / "src" / "content" / "aliases.json"
ATLAS_API = "https://atlas.hks.harvard.edu/api/graphql"
HS_SOURCE_CLASSES = ["HS2022", "HS2017"]
DESTINATION_TOP_N = 10
MIN_DEST_USD = 1_000_000
PEER_MIN_USD = 10_000_000
CONVERT_MIN_USD = 10_000_000


def clean(o):
    """Replace NaN/inf by None so the JSON is valid."""
    if isinstance(o, float):
        return None if (math.isnan(o) or math.isinf(o)) else o
    if isinstance(o, dict):
        return {k: clean(v) for k, v in o.items()}
    if isinstance(o, list):
        return [clean(v) for v in o]
    return o


def write(name: str, obj) -> None:
    text = json.dumps(clean(obj), separators=(",", ":"), ensure_ascii=False, allow_nan=False)
    for d in OUTS:
        d.mkdir(parents=True, exist_ok=True)
        (d / name).write_text(text, encoding="utf-8")
    print(f"  {name}: {len(text) / 1024:.0f} KB")


def usd(x) -> int:
    return int(round(float(x)))


# ---------- Atlas conversionPath (cached) ----------

def conversion_targets(code: str, cache: dict) -> list[str]:
    """HS92 4-digit targets of a Census code via the Atlas conversionPath. [] = nothing found."""
    if code in cache:
        return cache[code]
    result: list[str] = []
    for cls in HS_SOURCE_CLASSES:
        q = ('{ conversionPath(sourceCode:"%s", sourceClassification:%s, targetClassification:HS1992)'
             '{ codes{ sourceCode targetCodes } } }' % (code, cls))
        r = requests.post(ATLAS_API, json={"query": q}, timeout=60,
                          headers={"User-Agent": "RUG Data Wise student project (Puerto Rico export complexity)"})
        r.raise_for_status()
        body = r.json()
        time.sleep(0.6)
        if body.get("errors"):
            continue
        current = {code}
        for step in body["data"]["conversionPath"]:
            nxt = set()
            for c in step["codes"]:
                if any(c["sourceCode"].startswith(x) for x in current):
                    nxt.update(c["targetCodes"] or [])
            current = nxt
            if not current:
                break
        if current:
            result = sorted({c[:4] for c in current})
            break
    cache[code] = result
    return result


def main() -> None:
    atlas = RAW / "atlas"
    # ---- load raw ----
    p92 = pd.read_csv(atlas / "products_hs92.csv", dtype={"code": str})
    p12 = pd.read_csv(atlas / "products_hs12.csv", dtype={"code": str})
    py92 = pd.read_csv(atlas / "product_year_hs92.csv").merge(p92[["productId", "code", "productType"]], on="productId")
    goods92 = py92[py92.productType == "good"]
    layout = pd.read_csv(atlas / "umap_layout_hs92.csv", dtype={"product_hs92_code": str})
    edges = pd.read_csv(atlas / "top_edges_hs92.csv", dtype=str)
    peers_raw = pd.read_csv(atlas / "peers_hs92.csv").merge(p92[["productId", "code"]], on="productId")

    cen_all = pd.read_csv(RAW / "census" / "pr_exports_hs4_by_country.csv", dtype={"hs4": str, "cty_code": str})
    census_cov = json.loads((RAW / "census" / "coverage.json").read_text())
    det = cen_all[(cen_all.summary_lvl == "DET") & (cen_all.cty_code != "-")
                  & ~cen_all.cty_name.str.contains("TOTAL", case=False, na=False)]
    by_prod = det.groupby(["year", "hs4"], as_index=False)["value_usd"].sum()
    desc = det.drop_duplicates("hs4", keep="last").set_index("hs4")["hs4_desc"].to_dict()
    c_years = sorted(by_prod.year.unique().tolist())
    y_first, y_last = c_years[0], c_years[-1]

    # ---- P2.1 harmonisation ----
    a12, a92 = set(p12.code), set(p92.code)
    peak = by_prod.groupby("hs4").value_usd.max()
    cache_f = atlas / "conversion_cache.json"
    cache = json.loads(cache_f.read_text()) if cache_f.exists() else {}
    unmatched_big = [c for c in peak.index if c not in a12 and c not in a92 and peak[c] >= CONVERT_MIN_USD]
    conv = {}
    for c in unmatched_big:
        try:
            conv[c] = conversion_targets(c, cache)
        except Exception as e:  # network trouble: leave unconverted, but say so
            print(f"  !! conversionPath failed for {c}: {type(e).__name__}")
    cache_f.write_text(json.dumps(cache, indent=1))
    matches = match_hs4(set(peak.index), a12, a92, conv).set_index("hs4")
    hs_match = match_share_by_year(by_prod, matches.reset_index())

    iepr1 = pd.read_csv(RAW / "iepr" / "exhibit1_monthly.csv")
    iepr_annual = annual_from_monthly(iepr1, ["exports_usd", "imports_usd"])
    write("coverage.json", {
        "census_years": c_years, "census_unavailable_years": census_cov["unavailable_years"],
        "iepr_years": [int(y) for y in iepr_annual[iepr_annual.months == 12].year],
        "iepr_partial_years": {int(r.year): int(r.months) for r in iepr_annual[iepr_annual.months < 12].itertuples()},
        "iepr_last_month": iepr1.month.max(),
        "atlas_years": sorted(py92.year.unique().tolist()),
        "hs_match": hs_match,
        "generated_utc": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d")})

    # ---- P2.2 products ----
    n92 = p92.set_index("code")
    n12 = p12.set_index("code")

    def atlas_row(code: str):
        m = matches.loc[code] if code in matches.index else None
        for tbl, key in ((n92, "hs92"), (n12, "hs12")):
            if m is not None and isinstance(m[key], str) and m[key] in tbl.index:
                return tbl.loc[m[key]]
        return None

    sector_map = {}
    for c in peak.index:
        r = atlas_row(c)
        sector_map[c] = r["sector"] if r is not None else "Unclassified"
    pr_codes = [c for c in peak.index if peak[c] >= MIN_VALUE]
    ps = layout.set_index("product_hs92_code")
    codes = sorted(set(pr_codes) | set(ps.index))
    aliases_in = json.loads(ALIASES.read_text())
    alias_by_code: dict[str, list[str]] = {}
    for a, cs in aliases_in.items():
        for c in cs:
            alias_by_code.setdefault(c, []).append(a)
    products, hs92_of = [], {}
    for c in codes:
        m = matches.loc[c] if c in matches.index else None
        hs92 = (m["hs92"] if isinstance(m["hs92"], str) else None) if m is not None else (c if c in a92 else None)
        if m is None and c in a92:
            hs92 = c
        hs92_of[c] = hs92
        r = atlas_row(c) if m is not None else (n92.loc[c] if c in a92 else None)
        e = {"hs4": c,
             "name": str(r["nameShortEn"]) if r is not None else str(desc.get(c, c)).title(),
             "sector": str(r["sector"]) if r is not None else "Unclassified",
             "hs92_match": (m["match"] if m is not None else "exact"),
             "in_product_space": c in ps.index}
        if hs92 and hs92 != c:
            e["hs92"] = hs92
        if c in ps.index:
            e["x"], e["y"], e["cluster"] = round(float(ps.loc[c, "product_space_x"]), 4), \
                round(float(ps.loc[c, "product_space_y"]), 4), str(ps.loc[c, "product_space_cluster_name"])
        if c in alias_by_code:
            e["aliases"] = alias_by_code[c]
        products.append(e)
    write("products.json", products)
    prod_by = {p["hs4"]: p for p in products}

    # ---- P2.3 series, RCA, trajectories ----
    world = goods92[["code", "year", "exportValue"]]
    rca_by_year = {}
    mapped = by_prod.assign(hs92=by_prod.hs4.map(lambda c: matches.loc[c, "hs92"] if c in matches.index else None))
    for y in c_years:
        w = world[world.year == y]
        if w.empty:
            continue
        x = mapped[(mapped.year == y) & mapped.hs92.notna()].groupby("hs92")["value_usd"].sum().reset_index()
        r = rca(x.rename(columns={"hs92": "product", "value_usd": "value"}),
                w.rename(columns={"code": "product", "exportValue": "value"}))
        rca_by_year[y] = r
    pivot = by_prod.pivot_table(index="hs4", columns="year", values="value_usd", aggfunc="sum").reindex(columns=c_years).fillna(0)
    series = {}
    for c in pr_codes:
        h = matches.loc[c, "hs92"] if c in matches.index else None
        rows = []
        for y in c_years:
            rv = rca_by_year.get(y)
            rc = None
            if rv is not None and isinstance(h, str) and h in rv.index and pivot.loc[c, y] > 0:
                rc = round(float(rv[h]), 3)
            rows.append({"year": int(y), "value_usd": usd(pivot.loc[c, y]), "rca": rc})
        series[c] = rows
    write("pr_series.json", series)

    long = by_prod.rename(columns={"hs4": "product", "value_usd": "value"})
    start, end = y_first, y_last

    def traj(s: int) -> list[dict]:
        t = trajectories(long, s, end)
        # products above MIN_VALUE in some year but not at either end of the window: "transient"
        t.loc[(t.status == "never significant") & t.index.isin(pr_codes), "status"] = "transient"
        t = t[t.status != "never significant"]
        return [{"hs4": c, "start_value": usd(r.start_value), "end_value": usd(r.end_value), "status": r.status,
                 "start_year": int(s), "end_year": int(end)} for c, r in t.iterrows()]
    t_full = traj(start)
    write("trajectories.json", t_full)
    t13 = traj(2013) if start < 2013 else t_full
    write("trajectories_2013.json", t13)
    write("sectors.json", [{"year": int(r.year), "sector": r.sector, "value_usd": usd(r.value_usd)}
                           for r in sector_totals(by_prod, sector_map).itertuples()])
    conc = concentration(long)
    top1 = by_prod.sort_values("value_usd", ascending=False).groupby("year").head(1).set_index("year")["hs4"]
    conc_rows = [{"year": int(y), "total_usd": usd(r.total), "n_products": int(r.n_products),
                  "top1_share": round(float(r.top1_share), 4), "top3_share": round(float(r.top3_share), 4),
                  "hhi": round(float(r.hhi), 4), "top1_hs4": top1[y]} for y, r in conc.iterrows()]
    write("concentration.json", conc_rows)

    # ---- P2.4 PCI ----
    ranked = pci_ranks(goods92[["code", "year", "pci"]])
    wv = goods92.set_index(["code", "year"])["exportValue"]
    atlas_last = int(ranked.year.max())
    pci = {}
    for c in codes:
        h = hs92_of.get(c)
        if not h:
            continue
        d = ranked[(ranked.code == h) & (ranked.year >= 2002)].sort_values("year")
        if d.empty:
            continue
        pci[c] = [{"year": int(r.year), "pci": round(float(r.pci), 3), "rank": int(r.rank), "n": int(r.n),
                   "world_usd": usd(wv.get((h, r.year), 0))} for r in d.itertuples()]
    write("pci.json", pci)

    # ---- P2.5 destinations, peers ----
    g = det[det.value_usd >= MIN_DEST_USD].copy()
    g["country"] = g.cty_name.str.title()
    g = g.sort_values(["hs4", "year", "value_usd"], ascending=[True, True, False]).groupby(["hs4", "year"]).head(DESTINATION_TOP_N)
    dest: dict = {}
    for r in g.itertuples():
        if r.hs4 in prod_by:
            dest.setdefault(r.hs4, {}).setdefault(str(r.year), []).append({"country": r.country, "value_usd": usd(r.value_usd)})
    write("destinations.json", dest)
    big_latest = [c for c in pr_codes if pivot.loc[c, y_last] >= PEER_MIN_USD and hs92_of.get(c)]
    peers = {}
    for iso, d in peers_raw.groupby("iso3"):
        out = {}
        for c in big_latest:
            h = hs92_of[c]
            q = d[d.code == h].sort_values("year")
            if q.empty:
                continue
            out[c] = [{"year": int(r.year), "value_usd": usd(r.exportValue),
                       "rca": None if pd.isna(r.exportRca) else round(float(r.exportRca), 3),
                       "share": None if pd.isna(r.globalMarketShare) else round(float(r.globalMarketShare), 5)}
                      for r in q.itertuples()]
        peers[iso] = out
    write("peers.json", peers)

    # ---- P2.6 Product Space ----
    nodes = [{"hs4": c, "x": round(float(r.product_space_x), 4), "y": round(float(r.product_space_y), 4),
              "cluster": r.product_space_cluster_name} for c, r in ps.iterrows()]
    write("product_space.json", {"nodes": nodes, "edges": edges.values.tolist()})

    # ---- S4 HS6 detail (latest year, all-country totals) ----
    h6f = RAW / "census" / "pr_exports_hs6_total_latest.csv"
    if h6f.exists():
        h6 = pd.read_csv(h6f, dtype={"hs6": str})
        write("hs6.json", {"year": int(h6.year.iloc[0]), "products": {k: v for k, v in hs6_inside(h6).items() if k in prod_by}})
        hs6_year = int(h6.year.iloc[0])
        insulin = float(h6[h6.hs6 == "300431"].value_usd.sum())
    else:
        print("  !! no HS6 file: hs6.json not written (run 02_download_census_pr.py)")

    # ---- P2.7 totals ----
    ex10 = pd.read_csv(RAW / "iepr" / "exhibit10_monthly.csv")

    def e10(name: str) -> pd.DataFrame:
        a = annual_from_monthly(ex10[ex10.name == name][["month", "value_usd"]], ["value_usd"])
        return a
    fs = foreign_share(e10("Total"), e10("United States"))
    cen_tot = by_prod.groupby("year").value_usd.sum()
    nonus = fs.set_index("year").foreign_usd
    # S3: destinations of ALL outbound shipments incl. the U.S. mainland (IEPR Exhibit 10), full years only
    ex10_year = ex10[ex10.name != "Total"].assign(year=ex10.month.str[:4].astype(int))
    months_ok = set(e10("Total").query("months == 12").year)
    dest_all: dict = {}
    for yr, g in ex10_year[ex10_year.year.isin(months_ok)].groupby("year"):
        top = g.groupby("name").value_usd.sum().sort_values(ascending=False).head(10)
        dest_all[str(yr)] = [{"country": n, "value_usd": usd(v)} for n, v in top.items()]
    write("destinations_all.json", dest_all)
    totals = {
        "iepr": [{"year": int(r.year), "exports_usd": usd(r.exports_usd), "imports_usd": usd(r.imports_usd), "months": int(r.months)}
                 for r in iepr_annual.itertuples()],
        "iepr_monthly": [{"month": r.month, "exports_usd": usd(r.exports_usd), "imports_usd": usd(r.imports_usd)}
                         for r in iepr1.itertuples()],
        "census_foreign": [{"year": int(y), "exports_usd": usd(v)} for y, v in cen_tot.items()],
        "foreign_share": [{"year": int(r.year), "foreign_usd": usd(r.foreign_usd), "total_usd": usd(r.total_usd),
                           "share": round(float(r.share), 4)} for r in fs.itertuples()],
        "census_vs_iepr_nonus": [{"year": int(y), "census_usd": usd(cen_tot[y]), "iepr_nonus_usd": usd(nonus[y]),
                                  "ratio": round(float(cen_tot[y] / nonus[y]), 3)} for y in nonus.index if y in cen_tot.index],
    }
    write("totals.json", totals)

    # ---- P2.9 facts ----
    facts: dict = {}

    def fact(key, value, unit, label, source, by="05_build_web_data.py", reason=None):
        facts[key] = {"value": value, "unit": unit, "label": label, "source": source, "computed_by": by}
        if value is None:
            facts[key]["reason"] = reason or "not available"
    IEPR, CEN, ATL = "IEPR Comercio Externo (all shipments incl. U.S. mainland)", "U.S. Census Bureau (foreign destinations only)", "Atlas of Economic Complexity (HS92, goods)"
    full = iepr_annual[iepr_annual.months == 12].set_index("year")
    fy, ly = int(full.index.min()), int(full.index.max())
    pk = int(full.exports_usd.idxmax())
    fact("iepr_first_full_year", fy, "year", "First full year of IEPR data", IEPR)
    fact("iepr_exports_first_full_year_bn", round(full.loc[fy, "exports_usd"] / 1e9, 1), "USD bn", "IEPR exports, first full year", IEPR)
    fact("iepr_peak_year", pk, "year", "Year of highest IEPR exports (full years)", IEPR)
    fact("iepr_peak_bn", round(full.loc[pk, "exports_usd"] / 1e9, 1), "USD bn", "IEPR exports in the peak year", IEPR)
    fact("iepr_latest_full_year", ly, "year", "Latest full year of IEPR data", IEPR)
    fact("iepr_exports_latest_bn", round(full.loc[ly, "exports_usd"] / 1e9, 1), "USD bn", "IEPR exports, latest full year", IEPR)
    fact("iepr_imports_latest_bn", round(full.loc[ly, "imports_usd"] / 1e9, 1), "USD bn", "IEPR imports, latest full year", IEPR)
    fact("iepr_exports_per_day_latest_m", int(round(full.loc[ly, "exports_usd"] / 365 / 1e6)), "USD m per day", "IEPR exports per day, latest full year", IEPR)
    fact("census_first_year", int(y_first), "year", "First year with Census product data", CEN)
    fact("census_last_year", int(y_last), "year", "Last year with Census product data", CEN)
    fact("census_foreign_latest_bn", round(cen_tot[y_last] / 1e9, 1), "USD bn", "Census foreign exports, latest year (API statehs; see DECISIONS: runs above IEPR non-U.S. totals)", CEN)
    fsl = fs.set_index("year")
    if ly in fsl.index:
        sh = float(fsl.loc[ly, "share"])
        fact("foreign_share_latest_pct", round(sh * 100), "%", "Share of IEPR exports going to foreign countries (Exhibit 10), latest full year", IEPR)
        fact("not_foreign_share_latest_pct", round(100 - sh * 100), "%", "Share of IEPR exports going to the U.S. mainland, latest full year", IEPR)
    else:
        for k in ("foreign_share_latest_pct", "not_foreign_share_latest_pct"):
            fact(k, None, "%", k, IEPR, reason="IEPR Exhibit 10 incomplete for latest year")
    cl = conc.loc[y_last]
    t1 = top1[y_last]
    fact("top1_name_latest", prod_by[t1]["name"], "text", "Largest foreign-export product, latest year", CEN)
    fact("top1_share_latest_pct", round(float(cl.top1_share) * 100), "%", "Share of the largest product in Census foreign exports", CEN)
    fact("top3_share_latest_pct", round(float(cl.top3_share) * 100), "%", "Share of the three largest products", CEN)
    fact("hhi_latest", round(float(cl.hhi), 3), "index 0-1", "Herfindahl concentration index of foreign exports", CEN)
    fact("n_products_latest", int(cl.n_products), "count", "HS4 products above the minimum value, latest year", CEN)
    tc = pd.Series([t["status"] for t in t_full]).value_counts().to_dict()
    for k, st in (("n_grew", "grew"), ("n_declined", "declined"), ("n_disappeared", "disappeared"), ("n_new", "new")):
        fact(k, int(tc.get(st, 0)), "count", f"Products that {st} between {start} and {end}", CEN)
    dis = sorted([t for t in t_full if t["status"] == "disappeared"], key=lambda t: -t["start_value"])
    if dis:
        fact("largest_disappeared_name", prod_by.get(dis[0]["hs4"], {}).get("name", dis[0]["hs4"]), "text", "Largest product that disappeared", CEN)
        fact("largest_disappeared_start_m", round(dis[0]["start_value"] / 1e6), "USD m", "Its value in the first Census year", CEN)
    else:
        for k in ("largest_disappeared_name", "largest_disappeared_start_m"):
            fact(k, None, "", k, CEN, reason="no disappeared product")
    fact("atlas_last_year", atlas_last, "year", "Latest year with Atlas data", ATL)
    # context facts for the story cards (what the foreign-export data shows about sugar, tuna and rum)
    def peak_m(code):
        r = series.get(code)
        return round(max(x["value_usd"] for x in r) / 1e6, 1) if r else 0.0
    fact("hs1604_peak_m", peak_m("1604"), "USD m", "Highest yearly foreign exports of prepared or preserved fish (HS 1604)", CEN)
    fact("hs1701_peak_m", peak_m("1701"), "USD m", "Highest yearly foreign exports of cane sugar (HS 1701)", CEN)
    r2208 = series.get("2208")
    fact("hs2208_latest_m", round(r2208[-1]["value_usd"] / 1e6) if r2208 else None, "USD m", "Foreign exports of spirits (HS 2208), latest year", CEN)
    if dis:
        fact("largest_disappeared_share_pct", round(dis[0]["start_value"] / cen_tot[y_first] * 100, 1), "%", "The largest disappeared product as a share of all Census foreign exports in the first year", CEN)
    fact("pci_n_latest", int(ranked[ranked.year == atlas_last].shape[0]), "count", f"Goods ranked by PCI in {atlas_last}", ATL)

    def prk(code: str, year: int):
        s = pci.get(code, [])
        return next((r for r in s if r["year"] == year), None)
    for c in ("3004", "3002", "2937", "2208"):
        r = prk(c, atlas_last)
        fact(f"pci_rank_{c}_latest", r["rank"] if r else None, "rank", f"PCI rank of {c} in {atlas_last} (1 = most complex)", ATL, reason=None if r else "product not in Atlas")
    r03, rl = prk("3002", 2003), prk("3002", atlas_last)
    fact("pci_3002_2003", r03["pci"] if r03 else None, "PCI", "PCI of serums and vaccines, 2003", ATL)
    fact("pci_3002_latest", rl["pci"] if rl else None, "PCI", f"PCI of serums and vaccines, {atlas_last}", ATL)
    w0, w1 = wv.get(("3002", 2003)), wv.get(("3002", atlas_last))
    fact("world_3002_growth_x", round(float(w1 / w0), 1) if w0 and w1 else None, "x", f"World exports of 3002, {atlas_last} vs 2003", ATL)
    pr_ = peers_raw
    irl = pr_[(pr_.iso3 == "IRL") & (pr_.code == "2937") & (pr_.year == atlas_last)]
    fact("irl_2937_world_share_pct_latest", round(float(irl.globalMarketShare.iloc[0]) * 100, 1) if len(irl) else None, "%", f"Ireland's share of world exports of hormones, {atlas_last}", ATL)
    dom = pr_[(pr_.iso3 == "DOM") & (pr_.code == "9018") & (pr_.year == atlas_last)]
    fact("dom_9018_rca_latest", round(float(dom.exportRca.iloc[0]), 1) if len(dom) else None, "RCA", f"Dominican Republic RCA in medical instruments, {atlas_last}", ATL)
    rv = rca_by_year.get(atlas_last)
    n_rca = int(((rv > 1) & rv.index.isin(pivot.index.map(lambda c: hs92_of.get(c)))).sum()) if rv is not None else None
    fact("n_rca_gt1_latest", n_rca, "count", f"PR product groups with RCA > 1 in {atlas_last}", f"{CEN} vs {ATL}")
    fact("ps_nodes", len(nodes), "count", "Products with a position in the Product Space", ATL)
    fact("ps_goods", int((p92.productType == "good").sum()), "count", "Goods in Atlas HS92", ATL)
    fact("ps_edges", len(edges), "count", "Product Space links (top links)", ATL)
    ms = next(h for h in hs_match if h["year"] == y_last)["matched_share"]
    fact("hs_match_share_latest_pct", round(ms * 100, 1) if ms is not None else None, "%", "Share of Census export value matched to an Atlas product code", CEN)
    mm = iepr1.set_index("month")["exports_usd"]
    fact("iepr_last_month", iepr1.month.max(), "month", "Latest month in the IEPR data", IEPR)
    fact("iepr_2017_08_bn", round(mm["2017-08"] / 1e9, 1), "USD bn", "IEPR exports, August 2017", IEPR)
    fact("iepr_2017_09_bn", round(mm["2017-09"] / 1e9, 1), "USD bn", "IEPR exports, September 2017", IEPR)
    sec = sector_totals(by_prod, sector_map)
    for yr, key in ((y_first, "first"), (y_last, "latest")):
        sy = sec[sec.year == yr]
        fact(f"chemicals_share_{key}_pct", round(float(sy[sy.sector == "Chemicals"].value_usd.sum() / sy.value_usd.sum() * 100)), "%",
             f"Share of the Atlas sector 'Chemicals' (includes medicines) in Census foreign exports, {yr}", CEN)
    if h6f.exists():
        fact("hs6_year", hs6_year, "year", "Year of the HS6 detail", CEN)
        fact("insulin_300431_latest_usd", int(round(insulin)), "USD", "Foreign exports of insulin (HS 300431), HS6 year", CEN)
    write("facts.json", facts)
    print("done")


if __name__ == "__main__":
    main()
