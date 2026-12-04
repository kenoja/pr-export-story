"""Download Puerto Rico external-trade totals from the PR Institute of Statistics (IEPR).

Output: data/raw/iepr/exhibit1_monthly.csv  (month, exports_usd, imports_usd, balance_usd)
        data/raw/iepr/resumen_exhibit1.html (raw page)
Exports here = ALL outbound shipments of goods, including to the U.S. mainland.
Exhibits 4 (by HTS category) and 10 (by destination) need an ASP.NET postback (works, one POST each);
the outcome is written to exhibits_status.json.
"""
import json
import sys
from pathlib import Path

import requests
from bs4 import BeautifulSoup

sys.path.insert(0, str(Path(__file__).resolve().parent))
from transform import parse_iepr_exhibit1, parse_iepr_wide  # noqa: E402

URL = "http://apps.estadisticas.pr/iepr/Publicaciones/Proyectosespeciales/ComercioExterno/Resumen.aspx"
OUT = Path(__file__).resolve().parents[1] / "data" / "raw" / "iepr"
DDL = "dnn$ctr244927$import_export_reports$ddl_exhibits"


def get(url: str) -> str:
    last = None
    for _ in range(3):
        try:
            r = requests.get(url, timeout=60)
            r.raise_for_status()
            return r.text
        except requests.RequestException as e:
            last = e
    raise RuntimeError(f"GET failed after 3 tries: {last}")


def postback(html: str, value: str) -> str:
    """POST the page's hidden fields back with the exhibit selector set to `value`."""
    soup = BeautifulSoup(html, "lxml")
    data = {i["name"]: i.get("value", "") for i in soup.find_all("input", {"type": "hidden"}) if i.get("name")}
    data["__EVENTTARGET"] = DDL
    data[DDL] = value
    r = requests.post(URL, data=data, timeout=90)
    r.raise_for_status()
    return r.text


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    html = get(URL)
    (OUT / "resumen_exhibit1.html").write_text(html, encoding="utf-8")
    df = parse_iepr_exhibit1(html)
    if df.empty:
        sys.exit("Exhibit 1 parsed to 0 rows: page layout changed?")
    df.to_csv(OUT / "exhibit1_monthly.csv", index=False)
    print(f"Exhibit 1: {len(df)} months {df.month.iloc[0]} .. {df.month.iloc[-1]}")
    print((df.assign(year=df.month.str[:4]).groupby("year").exports_usd.sum() / 1e9).round(2).to_string())
    status = {}
    soup = BeautifulSoup(html, "lxml")
    sel = soup.find("select", {"name": DDL})
    options = {o.get_text(strip=True): o.get("value") for o in sel.find_all("option")} if sel else {}
    status["dropdown_options"] = options
    for label, key in (("exhibit4", "Exhibit 4"), ("exhibit10", "Exhibit 10")):
        val = next((v for t, v in options.items() if t.startswith(key + ".")), None)
        try:
            if val is None:
                raise RuntimeError("option not found")
            out = postback(html, val)
            (OUT / f"{label}_postback.html").write_text(out, encoding="utf-8")
            long = parse_iepr_wide(out)
            if long.empty:
                raise RuntimeError("posted ok but table not parsed")
            long.to_csv(OUT / f"{label}_monthly.csv", index=False)
            status[label] = f"ok: {long.name.nunique()} rows x {long.month.nunique()} months -> {label}_monthly.csv"
        except Exception as e:
            status[label] = f"failed: {str(e)[:150]}"
    (OUT / "exhibits_status.json").write_text(json.dumps(status, indent=2, ensure_ascii=False))
    print(json.dumps({k: v for k, v in status.items() if k != "dropdown_options"}, indent=2))


if __name__ == "__main__":
    main()
