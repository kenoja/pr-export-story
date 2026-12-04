import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EVENTS = json.loads((ROOT / "web/src/content/events.json").read_text(encoding="utf-8"))


def test_every_event_is_verified_and_sourced():
    # Why: the site may only publish historical claims that trace to a checked source (CLAUDE.md rule 1).
    for e in EVENTS:
        assert e["status"] == "verified", e["id"]
        assert e["sources"] and all(re.match(r"^https?://", s["url"]) for s in e["sources"]), e["id"]


def test_event_text_limits_hold_after_placeholders_are_filled():
    # Why: cards are read in a few seconds; REQUIREMENTS §3 caps text at 70 words, "how to see" at 25, title at 8.
    for e in EVENTS:
        assert len(re.sub(r"\{\w+\}", "1", e["text"]).split()) <= 70, e["id"]
        assert len(e["how_to_see"].split()) <= 25 and len(e["title"].split()) <= 8, e["id"]


def test_event_placeholders_exist_in_facts():
    # Why: an unresolved {fact_key} would print literally on screen.
    facts = json.loads((ROOT / "web/public/data/facts.json").read_text())
    for e in EVENTS:
        for k in re.findall(r"\{(\w+)\}", e["text"] + e["how_to_see"] + e["date"]):
            assert k in facts, (e["id"], k)
