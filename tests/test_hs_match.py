import sys
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from transform import (annual_from_monthly, foreign_share, match_hs4, match_share_by_year,  # noqa: E402
                       pci_ranks, sector_totals)

A12 = {"3002", "9018"}
A92 = {"3002", "2208", "8802"}


def test_match_covers_exact_converted_split_and_none():
    # Why: HS versions change; a silently dropped or wrongly merged code would misstate PR's export mix.
    m = match_hs4({"3002", "2208", "8800", "1111", "2222", "9999"}, A12, A92,
                  {"8800": ["8802"], "1111": ["2208", "3002"], "2222": []}).set_index("hs4")
    assert m.loc["3002", "match"] == "exact" and m.loc["3002", "hs12"] == "3002" and m.loc["3002", "hs92"] == "3002"
    assert m.loc["2208", "match"] == "exact" and pd.isna(m.loc["2208", "hs12"])  # only in HS92
    assert m.loc["8800", "match"] == "converted" and m.loc["8800", "hs92"] == "8802"
    assert m.loc["1111", "match"] == "split" and pd.isna(m.loc["1111", "hs92"])
    assert m.loc["2222", "match"] == "none" and m.loc["9999", "match"] == "none"


def test_conversion_to_a_code_missing_from_atlas_is_not_trusted():
    # Why: never pretend a product is in the Product Space when the target code is not there.
    m = match_hs4({"8800"}, A12, A92, {"8800": ["0000"]}).set_index("hs4")
    assert m.loc["8800", "match"] == "none"


def test_match_share_is_value_weighted_and_lists_unmatched():
    # Why: the About page reports the share of VALUE we could link to the Atlas, not the share of codes.
    by = pd.DataFrame({"year": [2024] * 3, "hs4": ["3002", "8800", "9802"], "value_usd": [90, 6, 4]})
    m = match_hs4({"3002", "8800", "9802"}, A12, A92, {})
    r = match_share_by_year(by, m)[0]
    assert r["matched_share"] == 0.9
    assert [u["hs4"] for u in r["unmatched"]] == ["8800", "9802"]


def test_pci_rank_one_is_most_complex_per_year():
    # Why: "more complex than X% of products" depends on rank direction and being computed within each year.
    py = pd.DataFrame({"code": list("ABCABC"), "year": [2000] * 3 + [2001] * 3,
                       "pci": [1.0, 2.0, 0.5, 3.0, 2.0, None]})
    r = pci_ranks(py).set_index(["year", "code"])
    assert r.loc[(2000, "B"), "rank"] == 1 and r.loc[(2000, "C"), "rank"] == 3
    assert r.loc[(2001, "A"), "rank"] == 1 and r.loc[(2001, "A"), "n"] == 2  # missing PCI is not ranked


def test_foreign_share_only_for_complete_years_and_uses_non_us_value():
    # Why: "the invisible three quarters" must not be computed from a part-year.
    tot = pd.DataFrame({"year": [2024, 2025], "value_usd": [100.0, 50.0], "months": [12, 6]})
    us = pd.DataFrame({"year": [2024, 2025], "value_usd": [75.0, 40.0], "months": [12, 6]})
    r = foreign_share(tot, us)
    assert list(r.year) == [2024] and r.share.iloc[0] == 0.25


def test_annual_from_monthly_counts_months():
    # Why: partial years (2002, 2026) must be recognisable so charts can label them.
    m = pd.DataFrame({"month": ["2025-11", "2025-12", "2026-01"], "exports_usd": [1.0, 2.0, 4.0]})
    a = annual_from_monthly(m, ["exports_usd"]).set_index("year")
    assert a.loc[2025, "exports_usd"] == 3 and a.loc[2025, "months"] == 2 and a.loc[2026, "months"] == 1


def test_sector_totals_sum_back_to_the_total():
    # Why: the stacked area (G2) must add up to the same total as every other chart.
    s = pd.DataFrame({"year": [2024, 2024, 2024], "hs4": ["a", "b", "z"], "value_usd": [1, 2, 3]})
    t = sector_totals(s, {"a": "X", "b": "X"})
    assert t.value_usd.sum() == 6 and set(t.sector) == {"X", "Unclassified"}


def test_hs6_inside_lists_big_sub_products_with_shares():
    # Why: the "inside this product" list must show where the HS4 value really sits (e.g. insulin inside medicaments), with honest shares.
    from transform import hs6_inside
    d = pd.DataFrame({"hs6": ["300431", "300490", "300439", "300212", "999999"],
                      "hs6_desc": ["INSULIN", "MEDICAMENTS NESOI", "HORMONES", "TINY", "ALONE"],
                      "value_usd": [2e6, 8e6, 0.5e6, 100.0, 5e6]})
    r = hs6_inside(d)
    assert [x["hs6"] for x in r["3004"]] == ["300490", "300431"]
    assert r["3004"][0]["share"] == pytest.approx(8e6 / (8e6 + 2e6 + 0.5e6 + 100), abs=1e-4)
    assert "9999" not in r  # one sub-product only: nothing "inside" to show


import pytest  # noqa: E402
