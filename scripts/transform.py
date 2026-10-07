"""Pure, tested transform functions (no I/O). Numbered scripts do the reading and writing."""
from __future__ import annotations

import re

import pandas as pd
from bs4 import BeautifulSoup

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
