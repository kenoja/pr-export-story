"""Pure, tested transform functions (no I/O). Numbered scripts do the reading and writing."""
from __future__ import annotations

import re

import pandas as pd
from bs4 import BeautifulSoup

# Products the CNE report (Nov 2025) names as PR's main exports, plus rum (2208).
FOCUS = ["3004", "3002", "2937", "9018", "9021", "3822", "2208"]
MIN_VALUE = 100_000  # a product counts as "exported" in a year above this value (USD)

_MONTH = re.compile(r"^(\d{2})/(\d{4})$")


def _num(text: str) -> float:
    return float(text.replace(",", "").strip())


def parse_iepr_exhibit1(html: str) -> pd.DataFrame:
    """Parse IEPR 'Exhibit 1' rows (MM/YYYY | Balance | Import | Export) into a monthly table.

    Columns: month (YYYY-MM), exports_usd, imports_usd, balance_usd. Sorted by month.
    """
    rows = []
    for tr in BeautifulSoup(html, "lxml").find_all("tr"):
        cells = [c.get_text(strip=True) for c in tr.find_all(["td", "th"])]
        if len(cells) != 4 or not _MONTH.match(cells[0]):
            continue
        mm, yyyy = _MONTH.match(cells[0]).groups()
        balance, imports, exports = (_num(c) for c in cells[1:])
        rows.append({"month": f"{yyyy}-{mm}", "exports_usd": exports,
                     "imports_usd": imports, "balance_usd": balance})
    return pd.DataFrame(rows, columns=["month", "exports_usd", "imports_usd", "balance_usd"]) \
        .drop_duplicates("month").sort_values("month").reset_index(drop=True)


def parse_iepr_wide(html: str) -> pd.DataFrame:
    """Parse an IEPR wide exhibit (rows = category or country, columns = MM/YYYY) into long format.

    Columns: region (continent heading for Exhibit 10, else ''), name, month (YYYY-MM), value_usd.
    Single-cell rows are continent headings. Includes the 'Total' row.
    """
    out = []
    for table in BeautifulSoup(html, "lxml").find_all("table"):
        if table.find("table"):
            continue
        rows = [[c.get_text(strip=True) for c in tr.find_all(["td", "th"])] for tr in table.find_all("tr")]
        head = next((r for r in rows if len(r) > 2 and r[0] == "" and _MONTH.match(r[1])), None)
        if head is None:
            continue
        months = [f"{m.group(2)}-{m.group(1)}" for m in map(_MONTH.match, head[1:])]
        region = ""
        for r in rows[rows.index(head) + 1:]:
            if len(r) == 1:
                region = r[0]
            elif len(r) == len(head):
                for month, v in zip(months, r[1:]):
                    out.append({"region": region, "name": r[0], "month": month, "value_usd": _num(v or "0")})
        break
    return pd.DataFrame(out, columns=["region", "name", "month", "value_usd"])


# ---------- analysis functions (tested in tests/test_explore.py) ----------

def concentration(df: pd.DataFrame) -> pd.DataFrame:
    """Per year: total, number of products, top-1/top-3 share, Herfindahl index (0-1).
    df columns: year, product, value."""
    def per_year(g):
        s = g.groupby("product")["value"].sum().sort_values(ascending=False)
        shares = s / s.sum()
        return pd.Series({"total": s.sum(), "n_products": int((s >= MIN_VALUE).sum()),
                          "top1_share": shares.iloc[0], "top3_share": shares.iloc[:3].sum(),
                          "hhi": (shares ** 2).sum()})
    return df.groupby("year").apply(per_year)


def trajectories(df: pd.DataFrame, start: int, end: int) -> pd.DataFrame:
    """Label each product: new / disappeared / grew / declined / stable.
    'disappeared' = above MIN_VALUE in `start`, below it in `end` (the project lead: 'what disappeared')."""
    wide = df.pivot_table(index="product", columns="year", values="value", aggfunc="sum").fillna(0)
    a, b = wide.get(start, 0), wide.get(end, 0)
    ratio = b / a.where(a > 0)
    label = pd.Series("stable", index=wide.index)
    label[(a >= MIN_VALUE) & (b < MIN_VALUE)] = "disappeared"
    label[(a < MIN_VALUE) & (b >= MIN_VALUE)] = "new"
    both = (a >= MIN_VALUE) & (b >= MIN_VALUE)
    label[both & (ratio >= 1.5)] = "grew"
    label[both & (ratio <= 1 / 1.5)] = "declined"
    label[(a < MIN_VALUE) & (b < MIN_VALUE)] = "never significant"
    return pd.DataFrame({"start_value": a, "end_value": b, "status": label})


def rca(exports: pd.DataFrame, world: pd.DataFrame) -> pd.Series:
    """Balassa RCA = (x_p / X) / (W_p / W) for one economy and one year.
    exports/world: columns product, value. RCA > 1 = product is a larger share of the
    economy's exports than of world trade."""
    x = exports.groupby("product")["value"].sum()
    w = world.groupby("product")["value"].sum()
    x, w = x.align(w, join="inner")
    return (x / x.sum()) / (w / w.sum())


def top_destinations(census: pd.DataFrame, hs4: str, year: int, n: int = 5) -> pd.DataFrame:
    """Largest single-country destinations; drops country groups and the all-country total."""
    d = census[(census.hs4 == hs4) & (census.year == year) & (census.summary_lvl == "DET")]
    d = d[(d.cty_code != "-") & ~d.cty_name.str.contains("TOTAL", case=False, na=False)]
    return d.nlargest(n, "value_usd")[["cty_name", "value_usd"]]


# ---------- HS harmonisation (P2.1) ----------

def match_hs4(codes: set[str], atlas12: set[str], atlas92: set[str],
              conversions: dict[str, list[str] | None]) -> pd.DataFrame:
    """Match Census HS4 codes to the Atlas.

    Order: exact code in Atlas HS12, then exact in Atlas HS92, then `conversions[code]` (HS92 targets
    from the Atlas conversionPath; None/[] = path gave nothing). One target -> 'converted', several ->
    'split' (kept unmatched), anything else -> 'none'.
    Columns: hs4, match (exact|converted|split|none), hs12 (code or None), hs92 (code or None).
    """
    rows = []
    for c in sorted(codes):
        in12, in92 = c in atlas12, c in atlas92
        if in12 or in92:
            rows.append((c, "exact", c if in12 else None, c if in92 else None))
            continue
        targets = sorted(set(conversions.get(c) or []))
        if len(targets) == 1 and targets[0] in atlas92:
            rows.append((c, "converted", None, targets[0]))
        elif len(targets) > 1:
            rows.append((c, "split", None, None))
        else:
            rows.append((c, "none", None, None))
    return pd.DataFrame(rows, columns=["hs4", "match", "hs12", "hs92"])


def match_share_by_year(by_year: pd.DataFrame, matches: pd.DataFrame) -> list[dict]:
    """Per year: share of export value whose HS4 matched ('exact' or 'converted'), plus what did not.

    by_year columns: year, hs4, value_usd. Returns the `hs_match` list of coverage.json."""
    m = by_year.merge(matches[["hs4", "match"]], on="hs4", how="left")
    m["match"] = m["match"].fillna("none")
    out = []
    for year, g in m.groupby("year"):
        total = g.value_usd.sum()
        ok = g[g.match.isin(["exact", "converted"])].value_usd.sum()
        un = g[~g.match.isin(["exact", "converted"])].sort_values("value_usd", ascending=False)
        out.append({"year": int(year), "matched_share": round(float(ok / total), 4) if total else None,
                    "unmatched": [{"hs4": r.hs4, "value_usd": int(r.value_usd), "reason": r.match}
                                  for r in un.head(15).itertuples()]})
    return out


# ---------- PCI ----------

def pci_ranks(py: pd.DataFrame) -> pd.DataFrame:
    """Add rank (1 = most complex) and n per year, over the rows given (goods only; caller filters).

    py columns: code, year, pci. Rows with missing PCI are dropped (not ranked)."""
    d = py.dropna(subset=["pci"]).copy()
    d["rank"] = d.groupby("year")["pci"].rank(ascending=False, method="min").astype(int)
    d["n"] = d.groupby("year")["pci"].transform("size").astype(int)
    return d


# ---------- totals (P2.7) ----------

def annual_from_monthly(monthly: pd.DataFrame, cols: list[str]) -> pd.DataFrame:
    """Sum monthly rows into calendar years, with the number of months present.

    monthly columns: month (YYYY-MM) + cols. Columns: year, <cols>, months."""
    m = monthly.assign(year=monthly["month"].str[:4].astype(int))
    out = m.groupby("year")[cols].sum()
    out["months"] = m.groupby("year")["month"].nunique()
    return out.reset_index()


def foreign_share(total: pd.DataFrame, us: pd.DataFrame) -> pd.DataFrame:
    """Share of outbound shipments NOT going to the U.S. mainland, for years with 12 months.

    total/us columns: year, value_usd, months (IEPR Exhibit 10 'Total' and 'United States' rows)."""
    t = total.merge(us, on="year", suffixes=("", "_us"))
    t = t[(t.months == 12) & (t.months_us == 12)]
    return pd.DataFrame({"year": t.year, "foreign_usd": t.value_usd - t.value_usd_us,
                         "total_usd": t.value_usd,
                         "share": (t.value_usd - t.value_usd_us) / t.value_usd}).reset_index(drop=True)


# ---------- sectors ----------

def sector_totals(series: pd.DataFrame, product_sector: dict[str, str]) -> pd.DataFrame:
    """Sum PR foreign exports by Atlas sector and year. series columns: year, hs4, value_usd."""
    s = series.assign(sector=series.hs4.map(product_sector).fillna("Unclassified"))
    return s.groupby(["year", "sector"], as_index=False)["value_usd"].sum()


# ---------- HS6 detail (S4) ----------

def hs6_inside(hs6: pd.DataFrame, min_value: float = 1_000_000, top: int = 6) -> dict[str, list[dict]]:
    """Largest HS6 sub-products inside each HS4 product, with their share of the HS4 total.

    hs6 columns: hs6, hs6_desc, value_usd (one year, all-country totals). A product is listed only when it has
    at least two sub-products above `min_value`, otherwise 'inside' would just repeat the product."""
    d = hs6.assign(hs4=hs6.hs6.str[:4])
    out: dict[str, list[dict]] = {}
    for hs4, g in d.groupby("hs4"):
        total = g.value_usd.sum()
        big = g[g.value_usd >= min_value].sort_values("value_usd", ascending=False)
        if len(big) < 2 or total <= 0:
            continue
        out[hs4] = [{"hs6": r.hs6, "name": r.hs6_desc.capitalize() if r.hs6_desc.isupper() else r.hs6_desc,
                     "value_usd": int(round(r.value_usd)), "share": round(float(r.value_usd / total), 4)}
                    for r in big.head(top).itertuples()]
    return out
