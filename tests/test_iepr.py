from pathlib import Path

import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from transform import parse_iepr_exhibit1, parse_iepr_wide  # noqa: E402

FIX = Path(__file__).parent / "fixtures"


def test_exhibit1_rows_parse_to_months_and_numbers():
    # Why: the whole "total exports" line of the story comes from this table; a layout change must fail loudly.
    df = parse_iepr_exhibit1((FIX / "iepr_exhibit1_sample.html").read_text())
    assert list(df.columns) == ["month", "exports_usd", "imports_usd", "balance_usd"]
    assert df.month.is_monotonic_increasing and df.month.iloc[0] == "2003-01"
    assert (df.exports_usd > 0).all()


def test_exhibit1_balance_is_exports_minus_imports():
    # Why: column order (Balance|Import|Export) is easy to mix up; this identity catches a swap.
    df = parse_iepr_exhibit1((FIX / "iepr_exhibit1_sample.html").read_text())
    assert ((df.exports_usd - df.imports_usd) - df.balance_usd).abs().max() < 1


def test_wide_exhibit_long_format_keeps_region_and_total():
    # Why: the U.S.-mainland share is derived from the 'United States' vs 'Total' rows of Exhibit 10.
    df = parse_iepr_wide((FIX / "iepr_exhibit10_sample.html").read_text())
    assert {"United States", "Total"} <= set(df.name)
    assert df.month.str.match(r"^\d{4}-\d{2}$").all()
    assert (df[df.name == "United States"].value_usd <= df[df.name == "Total"].value_usd.values[0] + 1).all()
