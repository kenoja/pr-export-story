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
