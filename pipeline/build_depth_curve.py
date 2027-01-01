"""Build the landing spot files in data/app.

depth_curve.json: average drive-start expected points by landing spot, overall and by season.
bootstrap.json: a sample of the resamples behind one of those ranges.
landings.json: where each team's kicks landed.
"""

import json
import re
from collections import Counter, defaultdict
from pathlib import Path
from random import Random
from statistics import fmean, quantiles

import polars as pl

ROOT = Path(__file__).resolve().parent.parent
KICKOFFS_PATH = ROOT / "data" / "processed" / "kickoffs.parquet"
OUT_PATH = ROOT / "data" / "app" / "depth_curve.json"
BOOTSTRAP_PATH = ROOT / "data" / "app" / "bootstrap.json"
LANDINGS_PATH = ROOT / "data" / "app" / "landings.json"

LANDING_SPOTS = ["end_zone", "deep", "middle", "short", "out_of_bounds"]
DEEP_EDGE = 10
LANDING_ZONE_EDGE = 20
LOW_SAMPLE = 20
REPLICATES = 2000
SEED = 42

BOOTSTRAP_SEASON = 2026
BOOTSTRAP_SPOT = "deep"
DRAWS_SHOWN = 240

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


def ep_by_game(kicks: list[dict]) -> dict[str, dict[str, list[float]]]:
    """Drive-start expected points, grouped by game and then by landing spot."""
    games = defaultdict(lambda: defaultdict(list))
    for kick in kicks:
        spots = games[kick["game_id"]]
        if kick["landing_spot"]:
            spots[kick["landing_spot"]].append(kick["first_scrimmage_ep"])
    return games


def bootstrap_means(kicks: list[dict]) -> dict[str, list[float]]:
    """Average expected points by spot in each resample of whole games."""
    blocks = [
        [(spot, sum(ep), len(ep)) for spot, ep in spots.items()]
        for spots in ep_by_game(kicks).values()
    ]
    rng = Random(SEED)
    draws = {spot: [] for spot in LANDING_SPOTS}
    for _ in range(REPLICATES):
        totals, counts = Counter(), Counter()
        for block in rng.choices(blocks, k=len(blocks)):
            for spot, total, n in block:
                totals[spot] += total
                counts[spot] += n
        for spot, n in counts.items():
            draws[spot].append(totals[spot] / n)
    return draws


def summarize(kicks: list[dict]) -> dict[str, dict]:
    draws = bootstrap_means(kicks)
    result = {}
    for spot in LANDING_SPOTS:
        ep = [kick["first_scrimmage_ep"] for kick in kicks if kick["landing_spot"] == spot]
        low, *_, high = quantiles(draws[spot], n=10, method="inclusive")
        result[spot] = {
            "avg_opponent_start_ep": round(fmean(ep), 6),
            "range_80": [round(low, 6), round(high, 6)],
            "n": len(ep),
            "low_sample": len(ep) < LOW_SAMPLE,
        }
    return result


def with_spots(kickoffs: pl.DataFrame) -> pl.DataFrame:
    return kickoffs.sort("season", "game_id", "play_id").with_columns(
        pl.col("desc").map_elements(landing_spot, return_dtype=pl.String).alias("landing_spot")
    )


def scored_kicks(kickoffs: pl.DataFrame) -> list[dict]:
    return with_spots(kickoffs).filter(pl.col("first_scrimmage_ep").is_not_null()).to_dicts()


def build(kickoffs: pl.DataFrame) -> list[dict]:
    kicks = scored_kicks(kickoffs)
    seasons = sorted({kick["season"] for kick in kicks})
    overall = summarize(kicks)
    by_season = {
        season: summarize([kick for kick in kicks if kick["season"] == season]) for season in seasons
    }
    return [
        {
            "landing_spot": spot,
            **overall[spot],
            "seasons": {str(season): by_season[season][spot] for season in seasons},
        }
        for spot in LANDING_SPOTS
    ]


def build_bootstrap(kickoffs: pl.DataFrame) -> dict:
    """The resamples behind one published range, for the picture on the method page."""
    kicks = [kick for kick in scored_kicks(kickoffs) if kick["season"] == BOOTSTRAP_SEASON]
    summary = summarize(kicks)[BOOTSTRAP_SPOT]
    return {
        "season": BOOTSTRAP_SEASON,
        "landing_spot": BOOTSTRAP_SPOT,
        "replicates": REPLICATES,
        "avg_opponent_start_ep": summary["avg_opponent_start_ep"],
        "range_80": summary["range_80"],
        "draws": [round(draw, 5) for draw in bootstrap_means(kicks)[BOOTSTRAP_SPOT][:DRAWS_SHOWN]],
    }


def landing_yard(desc: str) -> int | None:
    """Receiving team's yard line. Zero or less is the end zone. None when it was not recorded."""
    match = KICK_PATTERN.search(desc)
    if not match or match.group(2):
        return None
    kicking_side, _, landing_side, yard_text, _ = match.groups()
    yard_line = int(yard_text)
    return 100 - yard_line if landing_side == kicking_side else yard_line


def build_landings(kickoffs: pl.DataFrame) -> dict[str, list[list]]:
    """Each team's kicks as [season, landing spot index, yard line], with null for unrecorded values."""
    landings = defaultdict(list)
    for kick in with_spots(kickoffs).iter_rows(named=True):
        spot = kick["landing_spot"]
        landings[kick["kicking_team"]].append(
            [kick["season"], LANDING_SPOTS.index(spot) if spot else None, landing_yard(kick["desc"])]
        )
    return dict(sorted(landings.items()))


def main() -> None:
    kickoffs = pl.read_parquet(KICKOFFS_PATH)
    rows = build(kickoffs)
    OUT_PATH.write_text(json.dumps(rows, indent=2) + "\n")
    BOOTSTRAP_PATH.write_text(json.dumps(build_bootstrap(kickoffs)) + "\n")
    LANDINGS_PATH.write_text(json.dumps(build_landings(kickoffs), separators=(",", ":")) + "\n")
    for row in rows:
        print(row["landing_spot"], row["avg_opponent_start_ep"], row["range_80"], row["n"])


if __name__ == "__main__":
    main()
