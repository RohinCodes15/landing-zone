from pathlib import Path

import polars as pl

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"
KICKOFFS_PATH = ROOT / "data" / "processed" / "kickoffs.parquet"
OUT_PATH = ROOT / "data" / "processed" / "returners.parquet"
SEASONS = [2024, 2025, 2026]
MIN_RETURNS = 5

EXPECTED_COLS = [
    "season",
    "team",
    "returner_id",
    "returner_name",
    "returns",
    "avg_start_yardline",
    "ep_added_per_return",
    "rank",
]


def main() -> None:
    raw = pl.concat(
        [
            pl.read_parquet(
                RAW_DIR / f"pbp_{s}.parquet",
                columns=[
                    "game_id",
                    "play_id",
                    "kickoff_returner_player_id",
                    "kickoff_returner_player_name",
                    "epa",
                ],
            )
            for s in SEASONS
        ],
        how="diagonal_relaxed",
    ).with_columns(pl.col("play_id").cast(pl.Int64))

    kickoffs = pl.read_parquet(KICKOFFS_PATH)

    returners = (
        kickoffs.join(raw, on=["game_id", "play_id"], how="left")
        .filter((~pl.col("touchback")) & pl.col("kickoff_returner_player_id").is_not_null())
        # Convert opponent-goal-line yardline_100 to own-goal-line start yard line (e.g. 70 -> own 30)
        .with_columns((100.0 - pl.col("first_scrimmage_yardline_100")).alias("start_yardline"))
        .group_by(
            pl.col("season").cast(pl.Int32),
            pl.col("receiving_team").cast(pl.String).alias("team"),
            pl.col("kickoff_returner_player_id").cast(pl.String).alias("returner_id"),
        )
        .agg(
            pl.col("kickoff_returner_player_name").drop_nulls().first().cast(pl.String).alias("returner_name"),
            pl.len().cast(pl.Int32).alias("returns"),
            pl.col("start_yardline").mean().round(2).cast(pl.Float64).alias("avg_start_yardline"),
            pl.col("epa").mean().round(4).cast(pl.Float64).alias("ep_added_per_return"),
        )
        # shortcut: main returners defined as >= 5 returns in a season; adjust if UI wants top-N only
        .filter(pl.col("returns") >= MIN_RETURNS)
        .sort(
            ["season", "team", "returns", "avg_start_yardline", "returner_id"],
            descending=[False, False, True, True, False],
        )
        .with_columns(
            pl.int_range(1, pl.len() + 1).over(["season", "team"]).cast(pl.Int32).alias("rank")
        )
        .select(EXPECTED_COLS)
    )

    assert returners.columns == EXPECTED_COLS
    assert returners.null_count().sum_horizontal().item() == 0
    assert returners.unique(subset=["season", "team", "returner_id"]).height == returners.height
    assert returners.select(["season", "team"]).unique().height == 96
    assert returners["returns"].min() >= MIN_RETURNS
    assert returners.filter(
        (pl.col("avg_start_yardline") < 1) | (pl.col("avg_start_yardline") > 99)
    ).height == 0

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    returners.write_parquet(OUT_PATH)
    print(f"Wrote {returners.height} rows to {OUT_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
