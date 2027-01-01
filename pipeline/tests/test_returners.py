from pathlib import Path

import polars as pl

ROOT = Path(__file__).resolve().parent.parent.parent
RETURNERS_PATH = ROOT / "data" / "processed" / "returners.parquet"

EXPECTED_COLUMNS = [
    "season",
    "team",
    "returner_id",
    "returner_name",
    "returns",
    "avg_start_yardline",
    "rank",
]


def test_returners_schema_and_integrity() -> None:
    df = pl.read_parquet(RETURNERS_PATH)
    assert df.columns == EXPECTED_COLUMNS
    assert df.null_count().sum_horizontal().item() == 0
    assert df.unique(subset=["season", "team", "returner_id"]).height == df.height
    assert df.select(["season", "team"]).unique().height == 96
    assert df["returns"].min() >= 5
    assert df.filter((pl.col("avg_start_yardline") < 1) | (pl.col("avg_start_yardline") > 99)).height == 0
