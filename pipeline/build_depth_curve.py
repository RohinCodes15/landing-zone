"""Build data/app/depth_curve.json: average drive-start expected points by landing spot."""

import json
import re
from pathlib import Path

import polars as pl

ROOT = Path(__file__).resolve().parent.parent
KICKOFFS_PATH = ROOT / "data" / "processed" / "kickoffs.parquet"
OUT_PATH = ROOT / "data" / "app" / "depth_curve.json"

LANDING_SPOTS = ["end_zone", "deep", "middle", "short", "out_of_bounds"]
DEEP_EDGE = 10
LANDING_ZONE_EDGE = 20
LOW_SAMPLE = 20

KICK_PATTERN = re.compile(
    r"kicks -?\d+ yards from (?:([A-Z]+) )?\d+ to "
    r"(?:(end zone)|(?:([A-Z]+) )?(-?\d+))(, out of bounds|, short of landing zone)?"
)


def landing_spot(desc: str) -> str | None:
    """None when the text does not say where the kick landed, such as "to landing zone to end zone"."""
    match = KICK_PATTERN.search(desc)
    if not match:
        return None
    kicking_side, end_zone, landing_side, yard_text, outcome = match.groups()
    if outcome == ", out of bounds":
        return "out_of_bounds"
    if outcome == ", short of landing zone":
        return "short"
    if end_zone:
        return "end_zone"
    # Midfield has no team name, and a kick still on the kicking side never got there.
    if not landing_side or landing_side == kicking_side:
        return "short"
    yard_line = int(yard_text)
    if yard_line <= 0:
        return "end_zone"
    if yard_line <= DEEP_EDGE:
        return "deep"
    return "middle" if yard_line <= LANDING_ZONE_EDGE else "short"


def build(kickoffs: pl.DataFrame) -> list[dict]:
    scored = kickoffs.filter(pl.col("first_scrimmage_ep").is_not_null()).with_columns(
        pl.col("desc").map_elements(landing_spot, return_dtype=pl.String).alias("landing_spot")
    )
    rows = []
    for spot in LANDING_SPOTS:
        ep = scored.filter(pl.col("landing_spot") == spot)["first_scrimmage_ep"]
        rows.append(
            {
                "landing_spot": spot,
                "avg_opponent_start_ep": round(ep.mean(), 6),
                "n": ep.len(),
                "low_sample": ep.len() < LOW_SAMPLE,
            }
        )
    return rows


def main() -> None:
    rows = build(pl.read_parquet(KICKOFFS_PATH))
    OUT_PATH.write_text(json.dumps(rows, indent=2) + "\n")
    print(rows)


if __name__ == "__main__":
    main()
