from pathlib import Path

import polars as pl

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "data" / "raw"
OUT_PATH = ROOT / "data" / "processed" / "kickoffs.parquet"
FIXTURE_PATH = ROOT / "data" / "processed" / "fixtures" / "kickoffs_sample.parquet"
SEASONS = [2024, 2025, 2026]
SAMPLE_ROWS = 200
SAMPLE_SEED = 42

EXPECTED_COLS = [
    "game_id",
    "play_id",
    "season",
    "week",
    "kicking_team",
    "receiving_team",
    "kick_distance",
    "return_yards",
    "touchback",
    "desc",
]


def main() -> None:
    raw = pl.concat(
        [pl.read_parquet(RAW_DIR / f"pbp_{s}.parquet") for s in SEASONS],
        how="diagonal_relaxed",
    )

    kickoffs = (
        raw.filter(
            (pl.col("play_type") == "kickoff")
            & (pl.col("kickoff_attempt") == 1)
            # shortcut: onside filter relies on play desc text; revisit if nflverse adds a dedicated flag
            & (~pl.col("desc").str.to_lowercase().str.contains("onside"))
        )
        .select(
            pl.col("game_id").cast(pl.String),
            pl.col("play_id").cast(pl.Int64),
            pl.col("season").cast(pl.Int32),
            pl.col("week").cast(pl.Int32),
            # In nflverse PBP, defteam kicks and posteam receives on kickoffs
            pl.col("defteam").cast(pl.String).alias("kicking_team"),
            pl.col("posteam").cast(pl.String).alias("receiving_team"),
            pl.col("kick_distance").cast(pl.Float64),
            pl.col("return_yards").cast(pl.Float64),
            (pl.col("touchback") == 1.0).alias("touchback"),
            pl.col("desc").cast(pl.String),
        )
        .sort(["season", "week", "game_id", "play_id"])
    )

    assert kickoffs.columns == EXPECTED_COLS
    assert kickoffs.height > SAMPLE_ROWS
    assert kickoffs.null_count().sum_horizontal().item() == 0
    assert kickoffs.unique(subset=["game_id", "play_id"]).height == kickoffs.height
    assert kickoffs.filter(pl.col("desc").str.to_lowercase().str.contains("onside")).height == 0

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    FIXTURE_PATH.parent.mkdir(parents=True, exist_ok=True)

    kickoffs.write_parquet(OUT_PATH)
    sample = kickoffs.sample(n=SAMPLE_ROWS, seed=SAMPLE_SEED).sort(
        ["season", "week", "game_id", "play_id"]
    )
    assert sample.height == SAMPLE_ROWS
    sample.write_parquet(FIXTURE_PATH)

    print(f"Wrote {kickoffs.height} rows to {OUT_PATH.relative_to(ROOT)}")
    print(f"Wrote {sample.height} rows to {FIXTURE_PATH.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
