import json

import polars as pl
import pytest
from build_depth_curve import (
    BOOTSTRAP_PATH,
    KICKOFFS_PATH,
    LANDINGS_PATH,
    OUT_PATH,
    build,
    build_bootstrap,
    build_landings,
    landing_spot,
    landing_yard,
)


@pytest.mark.parametrize(
    ("desc", "expected"),
    [
        ("kicks 65 yards from SEA 35 to end zone, Touchback to the DEN 30.", "end_zone"),
        ("kicks 65 yards from MIA 35 to LV 0. 23-D.Laube pushed ob at 50 for 50 yards.", "end_zone"),
        ("kicks 68 yards from MIA 35 to LV -3. 23-D.Laube to LV 25 for 28 yards.", "end_zone"),
        ("kicks 55 yards from BUF 35 to DEN 10. 28-T.Badie MUFFS catch, ball out of bounds at DEN 11.", "deep"),
        ("kicks 54 yards from BUF 35 to DEN 11. 28-T.Badie to DEN 30 for 19 yards.", "middle"),
        ("kicks 45 yards from BUF 35 to DEN 20. 28-T.Badie to DEN 30 for 10 yards.", "middle"),
        ("kicks 39 yards from ARI 35 to ATL 26, short of landing zone. PENALTY on ARI.", "short"),
        ("kicks 22 yards from JAX 20 to JAX 42, ball declared dead.", "short"),
        ("kicks 15 yards from JAX 35 to 50. 9-A.Player to JAX 48 for 2 yards.", "short"),
        ("kicks 63 yards from TEN 35 to CLE 2, out of bounds. PENALTY on TEN.", "out_of_bounds"),
        ("kicks 65 yards from DAL 35 to landing zone to end zone, Touchback to the CLE 20.", None),
    ],
)
def test_landing_spot(desc: str, expected: str | None) -> None:
    assert landing_spot(desc) == expected


@pytest.mark.parametrize(
    ("desc", "expected"),
    [
        ("kicks 65 yards from SEA 35 to end zone, Touchback to the DEN 30.", None),
        ("kicks 65 yards from DAL 35 to landing zone to end zone, Touchback to the CLE 20.", None),
        ("kicks 68 yards from MIA 35 to LV -3. 23-D.Laube to LV 25 for 28 yards.", -3),
        ("kicks 54 yards from BUF 35 to DEN 11. 28-T.Badie to DEN 30 for 19 yards.", 11),
        ("kicks 15 yards from JAX 35 to 50. 9-A.Player to JAX 48 for 2 yards.", 50),
        ("kicks 5 yards from JAX 35 to JAX 40, ball declared dead.", 60),
    ],
)
def test_landing_yard(desc: str, expected: int | None) -> None:
    assert landing_yard(desc) == expected


def test_published_files_match_full_dataset() -> None:
    kickoffs = pl.read_parquet(KICKOFFS_PATH)
    rows = json.loads(OUT_PATH.read_text())
    landings = json.loads(LANDINGS_PATH.read_text())
    assert rows == build(kickoffs)
    assert json.loads(BOOTSTRAP_PATH.read_text()) == build_bootstrap(kickoffs)
    assert landings == build_landings(kickoffs)
    assert sum(map(len, landings.values())) == kickoffs.height


def test_every_average_sits_in_its_range_and_seasons_add_up() -> None:
    for row in json.loads(OUT_PATH.read_text()):
        assert row["n"] == sum(season["n"] for season in row["seasons"].values())
        for part in (row, *row["seasons"].values()):
            low, high = part["range_80"]
            assert low <= part["avg_opponent_start_ep"] <= high
