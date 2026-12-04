"""Data contract checks for web/public/data/*.json. Exits non-zero on any failure."""
import json
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "web" / "public" / "data"
REQUIRED = ["coverage", "products", "pr_series", "trajectories", "trajectories_2013", "sectors", "concentration",
            "pci", "destinations", "peers", "product_space", "totals", "facts", "destinations_all", "hs6"]
MAX_BYTES = 6 * 1024 * 1024
errors: list[str] = []


def bad(msg: str) -> None:
    errors.append(msg)


def reject_constant(name: str):
    raise ValueError(f"non-finite number {name}")


def walk(o, path: str, file: str) -> None:
    """Years must be ints; any *_usd / value / share key must be >= 0 (or null)."""
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ("year", "start_year", "end_year") and not (isinstance(v, int) and not isinstance(v, bool)):
                bad(f"{file}: {path}.{k} is not an integer year: {v!r}")
            if (k.endswith("_usd") or k in ("value", "share", "start_value", "end_value")) and isinstance(v, (int, float)) and v < 0:
                bad(f"{file}: {path}.{k} is negative: {v}")
            walk(v, f"{path}.{k}", file)
    elif isinstance(o, list):
        for i, v in enumerate(o[:5000]):
            walk(v, f"{path}[{i}]", file)


def main() -> int:
    loaded = {}
    total = 0
    for name in REQUIRED:
        f = DATA / f"{name}.json"
        if not f.exists():
            bad(f"missing {f.name}")
            continue
        total += f.stat().st_size
        try:
            loaded[name] = json.loads(f.read_text(encoding="utf-8"), parse_constant=reject_constant)
        except ValueError as e:
            bad(f"{f.name}: does not parse / has NaN or Infinity: {e}")
            continue
        walk(loaded[name], name, f.name)
    if total > MAX_BYTES:
        bad(f"total size {total / 1e6:.2f} MB exceeds 6 MB")
    if not errors:
        conc = {r["year"]: r["total_usd"] for r in loaded["concentration"]}
        sec: dict[int, int] = {}
        for r in loaded["sectors"]:
            sec[r["year"]] = sec.get(r["year"], 0) + r["value_usd"]
        for y, t in conc.items():
            if abs(sec.get(y, -1) - t) > len(loaded["sectors"]):
                bad(f"sectors for {y} sum to {sec.get(y)} but concentration total is {t}")
        cen = {r["year"]: r["exports_usd"] for r in loaded["totals"]["census_foreign"]}
        for y, t in conc.items():
            if abs(cen.get(y, -1) - t) > 1000:
                bad(f"totals.census_foreign {y} differs from concentration total")
        for r in loaded["totals"]["foreign_share"]:
            if not 0 <= r["share"] <= 1:
                bad(f"foreign_share {r['year']} outside 0..1")
        ids = {p["hs4"] for p in loaded["products"]}
        for c in loaded["pr_series"]:
            if c not in ids:
                bad(f"pr_series product {c} missing in products.json")
        nodes = {n["hs4"] for n in loaded["product_space"]["nodes"]}
        for a, b in loaded["product_space"]["edges"]:
            if a not in nodes or b not in nodes:
                bad(f"edge {a}-{b} has an endpoint that is not a node")
        for k, v in loaded["facts"].items():
            if v["value"] is None and not v.get("reason"):
                bad(f"fact {k} is null without a reason")
    if errors:
        print("VALIDATION FAILED:")
        for e in errors[:50]:
            print("  -", e)
        return 1
    print(f"OK: {len(REQUIRED)} files, {total / 1e6:.2f} MB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
