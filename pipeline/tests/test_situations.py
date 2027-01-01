import polars as pl

from build_situations import build, with_situations


def test_score_is_from_the_kicking_teams_side():
    kicks = pl.DataFrame({
        "score_differential": [-7, 3, 4],
        "qtr": [1, 2, 3],
        "roof": ["closed", "open", "outdoors"],
        "wind": [None, 10, 9],
    })
    result = with_situations(kicks)
    assert result["score"].to_list() == ["ahead", "close", "behind"]
    assert result["conditions"].to_list() == ["indoors", "windy", "light_wind"]


def test_outdoor_kicks_without_wind_have_no_conditions():
    kicks = pl.DataFrame({"score_differential": [0], "qtr": [1], "roof": ["outdoors"], "wind": [None]},
                         schema_overrides={"wind": pl.Int32})
    assert with_situations(kicks)["conditions"].to_list() == [None]


def test_kicks_without_a_drive_are_not_counted():
    kicks = pl.DataFrame({
        "season": [2026, 2026], "game_id": ["g", "g"], "play_id": [1, 2],
        "desc": ["A kicks 65 yards from SF 35 to end zone, Touchback"] * 2,
        "first_scrimmage_ep": [1.0, None], "score_differential": [0, 0], "qtr": [1, 1],
        "roof": ["dome", "dome"], "wind": [None, None],
    }, schema_overrides={"wind": pl.Int32})
    rows = build(kicks)
    assert len(rows) == 108
    assert [(row["landing_spot"], row["avg_opponent_start_ep"], row["n"]) for row in rows if row["n"]] == [
        ("end_zone", 1.0, 1)
    ]
