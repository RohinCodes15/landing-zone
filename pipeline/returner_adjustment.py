"""Estimate a top returner's incremental drive-start EP by landing spot."""

from collections import defaultdict
from pathlib import Path

import polars as pl

RETURNERS_PATH = Path("data/processed/returners.parquet")


def returner_inputs(rows, year):
    leaders = {
        row["team"]: row
        for row in pl.read_parquet(RETURNERS_PATH)
        .filter((pl.col("season") == year) & (pl.col("rank") == 1))
        .iter_rows(named=True)
    }
    raw = pl.read_parquet(
        f"data/raw/pbp_{year}.parquet",
        columns=["game_id", "play_id", "kickoff_returner_player_id"],
    )
    returners = {
        (game, int(play)): player
        for game, play, player in raw.iter_rows()
        if player is not None
    }
    samples = []
    for row in rows:
        game = row["game_id"]
        team = row["receiving_team"]
        player = None if row["touchback"] else returners.get((game, row["play_id"]))
        top = leaders.get(team)
        is_top = None if player is None else top is not None and player == top["returner_id"]
        samples.append((game, team, row["spot"], is_top, row["first_scrimmage_ep"]))
    return leaders, samples


def returner_adjustments(samples, ridge, weights=None):
    totals = defaultdict(lambda: [0, 0, 0, 0.0, 0.0])
    for game, team, spot, is_top, ep in samples:
        weight = 1 if weights is None else weights[game]
        group = totals[team, spot]
        group[0] += weight
        if is_top is not None:
            offset = 1 if is_top else 2
            group[offset] += weight
            group[offset + 2] += weight * ep

    adjustments = {}
    for key, (all_kicks, top_n, other_n, top_ep, other_ep) in totals.items():
        if top_n and other_n:
            effective_n = top_n * other_n / (top_n + other_n)
            # Only returns historically handled by other players can shift to the top returner.
            adjustments[key] = (
                (top_ep / top_n - other_ep / other_n)
                * effective_n / (effective_n + ridge)
                * other_n / all_kicks
            )
    return adjustments
