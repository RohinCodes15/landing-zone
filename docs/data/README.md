# Kickoff Data Pipeline

Documentation for the NFL kickoff dataset (`data/processed/kickoffs.parquet`) and its 200-row test fixture (`data/processed/fixtures/kickoffs_sample.parquet`).

## Data Source

- **Upstream:** Public [nflverse play-by-play releases](https://github.com/nflverse/nflverse-data/releases/tag/pbp) (`play_by_play_{season}.parquet`), fetched via `nflreadpy` (`polars` DataFrames).
- **Raw storage:** `data/raw/pbp_{2024,2025,2026}.parquet` (gitignored).
- **Processed outputs:**
  - `data/processed/kickoffs.parquet` — one row per non-onside kickoff play (`play_type == "kickoff"` and `kickoff_attempt == 1`, excluding `desc` containing `onside`), keyed by `(game_id, play_id)`.
  - `data/processed/fixtures/kickoffs_sample.parquet` — 200 deterministic real rows (`seed = 42`) with the exact same schema.

## Rebuild Commands

Run from the repository root:

```bash
# Refresh only the 2026 season and rebuild kickoffs.parquet + fixture (one command)
uv run --directory pipeline python refresh_2026.py

# Full cold rebuild (download 2024–2026 raw PBP, then build processed outputs)
uv run --directory pipeline python download_pbp.py && uv run --directory pipeline python build_kickoffs.py

# Run pytest data integrity tests
uv run --directory pipeline pytest -v
```

## Field List

Full schema contract also lives in `contracts/kickoffs.md`.

| Field | Type | Nullable | Description |
| --- | --- | --- | --- |
| `game_id` | `string` | No | nflverse game identifier (e.g., `2024_01_ARI_BUF`). |
| `play_id` | `int64` | No | Play identifier within the game. |
| `season` | `int32` | No | NFL season year (2024–2026). |
| `week` | `int32` | No | Week number within the season. |
| `kicking_team` | `string` | No | Team abbreviation kicking off (from nflverse `defteam`). |
| `receiving_team` | `string` | No | Team abbreviation receiving the kick (from nflverse `posteam`). |
| `kick_distance` | `float64` | No | Distance of the kickoff in yards. |
| `return_yards` | `float64` | No | Kickoff return yards (`0.0` on touchbacks or no-return plays). |
| `touchback` | `bool` | No | Whether the kickoff resulted in a touchback. |
| `desc` | `string` | No | Official play-by-play text description. |
| `first_scrimmage_yardline_100` | `float64` | Yes | Yards from opponent's goal line on the receiving team's first scrimmage play of the drive (`null` if no scrimmage play occurred). |
| `first_scrimmage_ep` | `float64` | Yes | nflverse expected points on the receiving team's first scrimmage play of the drive (`null` if no scrimmage play occurred). |
| `roof` | `string` | No | Stadium roof state (`outdoors`, `dome`, `closed`, `open`). |
| `temp` | `int32` | Yes | Game temperature in °F (`null` for indoor/unreported games). |
| `wind` | `int32` | Yes | Wind speed in mph (`null` for indoor/unreported games). |
| `score_differential` | `int32` | No | Pre-kickoff score difference from the receiving team's perspective (`posteam_score - defteam_score`). |
| `qtr` | `int32` | No | Quarter number (`1`–`4`, `5` for overtime). |
| `game_seconds_remaining` | `int32` | No | Seconds remaining in the game (`0`–`3600`). |

## Counts (As of 2026-12-31)

| Season | Weeks | Games | Processed Kickoffs | Touchbacks | Non-Touchbacks | Excluded (`No Play` / Onside) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2024 | 1–22 | 285 | 2,895 | 1,880 | 1,015 | 6 / 54 |
| 2025 | 1–22 | 285 | 2,865 | 610 | 2,255 | 9 / 53 |
| 2026 | 1–16 | 240 | 2,428 | 394 | 2,034 | 5 / 46 |
| **Total** | — | **810** | **8,188** | **2,884** | **5,304** | **20 / 153** |

- First scrimmage play matched: **8,083 / 8,188** (`98.7%`).
- Landing-spot parse rate from `desc`: **8,185 / 8,188** (`99.96%`).
- See `docs/data/quality.md` for full outcome breakdowns and null checks, and `docs/data/rules.md` for 2024–2026 rule changes.

## Known Limits

- **Onside filtering:** Relies on case-insensitive `"onside"` substring match in `desc` because nflverse PBP has no dedicated onside-kick flag.
- **Nullified plays:** 20 penalty-nullified kickoffs (`kickoff_attempt != 1`) are excluded.
- **Missing first scrimmage play (105 rows / 1.28%):** `first_scrimmage_yardline_100` and `first_scrimmage_ep` are `null` when the kickoff ends the drive or half (return TDs, fumbles lost, end of half/game).
- **Pre-snap penalties on 1st down (364 rows):** `no_play` penalties with `down == 1` are kept as the first scrimmage play so starting yardline and EP reflect the kickoff outcome rather than a subsequent offensive penalty.
- **Weather nulls:** `temp` and `wind` are `null` on 4,048 rows (`49.4%`), mostly indoor/closed-roof stadiums and unreported games.
- **Perspective convention:** `score_differential` uses nflverse's `posteam - defteam` sign (receiving team minus kicking team).
- **No tracking telemetry & partial 2026 season:** Public PBP lacks hang time, spin rate, and lateral landing coordinates, and 2026 data currently covers Weeks 1–16 (240 games). Re-run `refresh_2026.py` as new weeks post.
