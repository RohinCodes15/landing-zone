"""Build data/app/situations.json: a first sample of drive-start expected points by game situation.

League averages from 2025 and 2026, when a standard touchback came out to the 35.
Outdoor kicks with no recorded wind and overtime kicks are left out.
"""

import json
from itertools import product

import polars as pl

from build_depth_curve import KICKOFFS_PATH, LOW_SAMPLE, ROOT, with_spots

OUT_PATH = ROOT / "data" / "app" / "situations.json"
SEASONS = [2025, 2026]
ONE_SCORE_EDGE = 4
WINDY_MPH = 10

SCORES = ["behind", "close", "ahead"]
QUARTERS = [1, 2, 3, 4]
CONDITIONS = ["indoors", "light_wind", "windy"]
TARGETS = ["end_zone", "deep", "middle"]
KEYS = ["score", "quarter", "conditions", "landing_spot"]


def with_situations(kickoffs: pl.DataFrame) -> pl.DataFrame:
    # Play-by-play lists the receiving team as the offense on a kickoff, so flip the sign.
    lead = -pl.col("score_differential")
    return kickoffs.with_columns(
        pl.when(lead <= -ONE_SCORE_EDGE).then(pl.lit("behind"))
        .when(lead >= ONE_SCORE_EDGE).then(pl.lit("ahead"))
        .when(lead.is_not_null()).then(pl.lit("close"))
        .alias("score"),
        pl.col("qtr").alias("quarter"),
        pl.when(pl.col("roof").is_in(["dome", "closed"])).then(pl.lit("indoors"))
        .when(pl.col("wind") >= WINDY_MPH).then(pl.lit("windy"))
        .when(pl.col("wind").is_not_null()).then(pl.lit("light_wind"))
        .alias("conditions"),
    )


def build(kickoffs: pl.DataFrame) -> list[dict]:
    """One row for every situation and legal target, with no average where there were no kicks."""
    # Kicks with no scrimmage play after them, such as return touchdowns, have no drive to value.
    in_scope = pl.col("season").is_in(SEASONS) & pl.col("first_scrimmage_ep").is_not_null()
    kicks = with_situations(with_spots(kickoffs.filter(in_scope)))
    groups = {
        tuple(row[key] for key in KEYS): row
        for row in kicks.group_by(KEYS)
        .agg(pl.col("first_scrimmage_ep").mean().alias("ep"), pl.len().alias("n"))
        .to_dicts()
    }
    rows = []
    for cell in product(SCORES, QUARTERS, CONDITIONS, TARGETS):
        group = groups.get(cell, {"ep": None, "n": 0})
        rows.append({
            **dict(zip(KEYS, cell)),
            "avg_opponent_start_ep": None if group["ep"] is None else round(group["ep"], 6),
            "n": group["n"],
            "low_sample": group["n"] < LOW_SAMPLE,
        })
    return rows


if __name__ == "__main__":
    rows = build(pl.read_parquet(KICKOFFS_PATH))
    OUT_PATH.write_text("[\n" + ",\n".join(f"  {json.dumps(row)}" for row in rows) + "\n]\n")
    print(f"{len(rows)} rows, {sum(row['n'] for row in rows)} kicks")
