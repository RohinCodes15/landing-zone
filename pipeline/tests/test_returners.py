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
    "ep_added_per_return",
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


def test_returners_ep_added_per_return() -> None:
    df = pl.read_parquet(RETURNERS_PATH)
    ep = df["ep_added_per_return"]
    assert ep.null_count() == 0
    assert ep.is_finite().all()
    assert ep.min() > -7.5 and ep.max() < 7.5
    # Weighted league-wide average EPA per return should sit near 0
    weighted_mean = (df["ep_added_per_return"] * df["returns"]).sum() / df["returns"].sum()
    assert -1.0 < weighted_mean < 1.0
