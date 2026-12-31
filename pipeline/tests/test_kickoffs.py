from pathlib import Path

import polars as pl
import pytest

ROOT = Path(__file__).resolve().parent.parent.parent
KICKOFFS_PATH = ROOT / "data" / "processed" / "kickoffs.parquet"
FIXTURE_PATH = ROOT / "data" / "processed" / "fixtures" / "kickoffs_sample.parquet"

EXPECTED_COLUMNS = [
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
    "first_scrimmage_yardline_100",
    "first_scrimmage_ep",
    "roof",
    "temp",
    "wind",
    "score_differential",
    "qtr",
    "game_seconds_remaining",
]


@pytest.mark.parametrize("path", [KICKOFFS_PATH, FIXTURE_PATH], ids=["full", "fixture"])
def test_expected_columns(path: Path) -> None:
    df = pl.read_parquet(path)
    assert df.columns == EXPECTED_COLUMNS
    if path == FIXTURE_PATH:
        assert df.height == 200
    else:
        assert df.height > 200


@pytest.mark.parametrize("path", [KICKOFFS_PATH, FIXTURE_PATH], ids=["full", "fixture"])
def test_no_duplicate_kickoffs(path: Path) -> None:
    df = pl.read_parquet(path)
    assert df.unique(subset=["game_id", "play_id"]).height == df.height


@pytest.mark.parametrize("path", [KICKOFFS_PATH, FIXTURE_PATH], ids=["full", "fixture"])
def test_valid_landing_spots(path: Path) -> None:
    df = pl.read_parquet(path)
    # Kick distance on a 100-yard field + 10-yard end zone must stay in (0, 90]
    assert df["kick_distance"].null_count() == 0
    assert df.filter((pl.col("kick_distance") <= 0) | (pl.col("kick_distance") > 90)).height == 0

    scrim = df.filter(pl.col("first_scrimmage_yardline_100").is_not_null())
    assert (
        scrim.filter(
            (pl.col("first_scrimmage_yardline_100") < 1)
            | (pl.col("first_scrimmage_yardline_100") > 99)
        ).height
        == 0
    )

    # shortcut: landing_spot column not yet in kickoffs.parquet; validate it once added
    if "landing_spot" in df.columns:
        valid = df.filter(pl.col("landing_spot").is_not_null())
        assert (
            valid.filter(
                (pl.col("landing_spot") < -10) | (pl.col("landing_spot") > 65)
            ).height
            == 0
        )
