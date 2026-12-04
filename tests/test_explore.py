"""Tests for the analysis functions in scripts/transform.py. Each test states WHY the behaviour matters.
Run: python -m pytest tests -q
"""
import importlib.util
from pathlib import Path

import pandas as pd
import pytest

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("explore", ROOT / "scripts" / "transform.py")
ex = importlib.util.module_from_spec(spec)
spec.loader.exec_module(ex)

SWISS = ROOT / "tests" / "fixtures" / "swiss_exportsPCI.csv"  # Atlas data from the project lead's Swiss prototype


def test_disappeared_products_are_found():
    # the project lead asked "what disappeared". A product exported at scale at the start and
    # (almost) not at the end must be labelled 'disappeared', not 'declined'.
    df = pd.DataFrame({"year": [2005, 2023, 2005, 2023, 2005, 2023, 2005, 2023],
                       "product": ["A", "A", "B", "B", "C", "C", "D", "D"],
                       "value": [5e8, 0, 1e8, 3e8, 2e8, 0.9e8, 0, 4e7]})
    t = ex.trajectories(df, 2005, 2023)["status"]
    assert t["A"] == "disappeared"
    assert t["B"] == "grew"
    assert t["C"] == "declined"
    assert t["D"] == "new"


def test_noise_below_threshold_is_not_a_story():
    # Tiny values (e.g. a one-off $5k shipment) must not show up as new/disappeared products,
    # otherwise the website would surface noise as "emerging capabilities".
    df = pd.DataFrame({"year": [2005, 2023], "product": ["X", "X"], "value": [5_000, 0]})
    assert ex.trajectories(df, 2005, 2023)["status"]["X"] == "never significant"


def test_concentration_detects_single_product_economy():
    # The landscape view must show PR's dependence on few products: one product = HHI 1,
    # four equal products = HHI 0.25.
    one = pd.DataFrame({"year": [2020], "product": ["3004"], "value": [1e9]})
    four = pd.DataFrame({"year": [2020] * 4, "product": list("ABCD"), "value": [1e9] * 4})
    assert ex.concentration(one).loc[2020, "hhi"] == pytest.approx(1.0)
    assert ex.concentration(four).loc[2020, "hhi"] == pytest.approx(0.25)
    assert ex.concentration(four).loc[2020, "top3_share"] == pytest.approx(0.75)


def test_destinations_exclude_groups_and_totals():
    # "Top 5 countries" must list real countries; Census also returns country groups
    # (e.g. European Union) and an all-country total that would always rank first.
    c = pd.DataFrame({
        "year": 2024, "hs4": "3002",
        "cty_code": ["-", "0003", "4280", "4120", "5880"],
        "cty_name": ["TOTAL FOR ALL COUNTRIES", "EUROPEAN UNION", "GERMANY", "NETHERLANDS", "JAPAN"],
        "summary_lvl": ["DET", "CGP", "DET", "DET", "DET"],
        "value_usd": [9e9, 6e9, 4e9, 2e9, 1e9]})
    names = ex.top_destinations(c, "3002", 2024)["cty_name"].tolist()
    assert names == ["GERMANY", "NETHERLANDS", "JAPAN"]


def test_rca_threshold_means_larger_share_than_world():
    # RCA > 1 is shown to users as "PR is specialised in this product". So a product that is
    # 50% of the economy's exports but 10% of world trade must give exactly 5, and a product
    # with the same share in both must give exactly 1.
    econ = pd.DataFrame({"product": ["A", "B", "C"], "value": [50, 40, 10]})
    world = pd.DataFrame({"product": ["A", "B", "C"], "value": [100, 800, 100]})
    r = ex.rca(econ, world)
    assert r["A"] == pytest.approx(5.0)
    assert r["B"] == pytest.approx(0.5)
    assert r["C"] == pytest.approx(1.0)


@pytest.mark.skipif(not SWISS.exists(), reason="fixture missing")
def test_rca_matches_atlas_specialisation_pattern():
    # Our RCA must rank products the same way as the Atlas RCA, otherwise PR's
    # "advantages" would not be comparable with the Atlas. Within one year our RCA is the
    # Atlas RCA times a constant (different totals), so the ratio must be ~constant.
    s = pd.read_csv(SWISS, dtype={"code": str})
    s = s[(s.year == 2021) & (s.countryTrade_M > 1) & (s.valueRCA > 0.05)]
    ours = ex.rca(s.rename(columns={"code": "product", "countryTrade_M": "value"}),
                  s.rename(columns={"code": "product", "worldTrade_M": "value"}))
    atlas = s.set_index("code")["valueRCA"]
    ratio = (ours / atlas).dropna()
    assert ratio.std() / ratio.mean() < 0.05
