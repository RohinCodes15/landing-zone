# Kickoff Data Quality Report

Last refreshed: **2026-12-31** via `uv run --directory pipeline python refresh_2026.py`.
Test suite: `uv run --directory pipeline pytest -v` (**6 / 6 passed**).

## Season Coverage (`data/processed/kickoffs.parquet`)

| Season | Weeks | Games | Processed Kickoffs | Raw `play_type == "kickoff"` | Nullified (`No Play`) Excluded | Onside Excluded | First Scrimmage Matched |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2024 | 1–22 | 285 | 2,895 | 2,955 | 6 | 54 | 2,857 (98.7%) |
| 2025 | 1–22 | 285 | 2,865 | 2,927 | 9 | 53 | 2,829 (98.7%) |
| 2026 | 1–16 | 240 | 2,428 | 2,479 | 5 | 46 | 2,397 (98.7%) |
| **Total** | — | **810** | **8,188** | **8,361** | **20** | **153** | **8,083 (98.7%)** |

Sample fixture (`data/processed/fixtures/kickoffs_sample.parquet`): **200 rows** (`seed = 42`), **18 columns** (exact schema match with full dataset).

## Outcome Breakdown by Season (Derived from `touchback` & `desc`)

| Season | Touchback | Returned | Short Kick (>20 yd line) | Out of Bounds | Onside (Excluded) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2024 | 1,880 | 976 | 21 | 18 | 54 |
| 2025 | 610 | 2,167 | 45 | 43 | 53 |
| 2026 | 394 | 1,961 | 42 | 31 | 46 |
| **Total** | **2,884** | **5,104** | **108** | **92** | **153** |

## Landing-Spot Parse Rate (`desc`)

| Season | Processed Kickoffs | Parsed | Parse Rate |
| --- | ---: | ---: | ---: |
| 2024 | 2,895 | 2,893 | 99.93% |
| 2025 | 2,865 | 2,864 | 99.97% |
| 2026 | 2,428 | 2,428 | 100.00% |
| **Total** | **8,188** | **8,185** | **99.96%** |

## Null & Integrity Checks

- **Duplicates on `(game_id, play_id)`:** `0`
- **Nulls in required columns** (`game_id`, `play_id`, `season`, `week`, `kicking_team`, `receiving_team`, `kick_distance`, `return_yards`, `touchback`, `desc`, `roof`, `score_differential`, `qtr`, `game_seconds_remaining`): `0`
- **Nullable columns:**
  - `first_scrimmage_yardline_100` / `first_scrimmage_ep`: `105` nulls (`1.28%` — return TDs, fumbles lost, and end-of-half/game kickoffs with no subsequent scrimmage play)
  - `temp` / `wind`: `4,048` nulls (`49.44%` — indoor/closed-roof stadiums and unreported games)
