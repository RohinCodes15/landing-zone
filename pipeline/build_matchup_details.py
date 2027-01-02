"""Explain the edges in data/app/matchups.json: kicks per game, edge per kick and the runner-up spot.

Repeats the point estimate in export_app.matchups and stops if any edge differs from matchups.json.
Run from the repo root after export_app.py.
"""

import json
from collections import Counter, defaultdict

import polars as pl

from build_depth_curve import landing_spot
from export_app import (
    APP, LEGAL_SPOTS, RIDGE, SOURCE, STANDARD_KICK, eligible_kicks, ep_keys, fit, start_ep, touchback_eps,
)
from returner_adjustment import returner_adjustments, returner_inputs

TOLERANCE = 2e-6


def build() -> dict:
    published = json.loads((APP / "matchups.json").read_text())
    last_week = json.loads((APP / "summary.json").read_text())["season_last_week_in_data"]
    year = max(map(int, last_week))
    full = pl.read_parquet(SOURCE).sort(["season", "week", "game_id", "play_id"])
    # The kickoffs can be newer than the exports, so use the weeks the exports used.
    rows = full.filter((pl.col("season") == year) & (pl.col("week") <= last_week[str(year)])).to_dicts()
    rows = [{**row, "spot": landing_spot(row["desc"])} for row in rows]
    eligible = eligible_kicks(rows)

    kicks, games = Counter(), defaultdict(set)
    for row in rows:
        for team in (row["kicking_team"], row["receiving_team"]):
            games[team].add(row["game_id"])
        kicks[row["kicking_team"]] += bool(STANDARD_KICK.search(row["desc"]))
    rates = {team: kicks[team] / len(games[team]) for team in games}

    touchbacks = touchback_eps(eligible, year)
    baseline = sum(row["first_scrimmage_ep"] for row in touchbacks) / len(touchbacks)
    model = fit(eligible, ep_keys, "first_scrimmage_ep")
    _, samples = returner_inputs(eligible, year)
    returner_ep = returner_adjustments(samples, RIDGE)

    matchups = []
    for row in published:
        kicking, opponent = row["kicking_team"], row["opponent"]
        edges = {
            spot: baseline - start_ep(model, year, spot, kicking, opponent) - returner_ep.get((opponent, spot), 0)
            for spot in LEGAL_SPOTS
        }
        best, runner_up, _ = sorted(edges, key=edges.__getitem__, reverse=True)
        if best != row["best_landing_spot"] or abs(edges[best] * rates[kicking] - row["points_per_game_gained"]) > TOLERANCE:
            raise SystemExit(f"{kicking}-{opponent} does not match matchups.json. Rerun export_app.py first.")
        matchups.append({
            "kicking_team": kicking,
            "opponent": opponent,
            "edge_per_kick": round(edges[best], 6),
            "runner_up_spot": runner_up,
            "runner_up_gap_per_kick": round(edges[best] - edges[runner_up], 6),
        })

    end_zone = [row for row in eligible if row["spot"] == "end_zone"]
    return {
        "season": year,
        "touchback_ep": round(baseline, 6),
        "end_zone_touchback_rate": round(sum(row["touchback"] for row in end_zone) / len(end_zone), 6),
        "kicks_per_game": {team: round(rate, 6) for team, rate in sorted(rates.items())},
        "matchups": matchups,
    }


if __name__ == "__main__":
    details = build()
    (APP / "matchup_details.json").write_text(json.dumps(details, indent=1) + "\n")
    print(f"{len(details['matchups'])} matchups match matchups.json")
