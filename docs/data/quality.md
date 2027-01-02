# Kickoff Data Quality Report

Last refreshed: **2027-01-01** via `uv run --directory pipeline python refresh_2026.py`.
Test suite: `uv run --directory pipeline pytest -v` (**27 / 27 passed**).

## Season Coverage (`data/processed/kickoffs.parquet`)

| Season | Weeks | Games | Processed Kickoffs | Raw `play_type == "kickoff"` | Nullified (`No Play`) Excluded | Onside Excluded | First Scrimmage Matched |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2024 | 1–22 | 285 | 2,895 | 2,955 | 6 | 54 | 2,857 (98.7%) |
| 2025 | 1–22 | 285 | 2,865 | 2,927 | 9 | 53 | 2,829 (98.7%) |
| 2026 | 1–17 | 241 | 2,444 | 2,495 | 5 | 46 | 2,413 (98.7%) |
| **Total** | — | **811** | **8,204** | **8,377** | **20** | **153** | **8,099 (98.7%)** |

Sample fixture (`data/processed/fixtures/kickoffs_sample.parquet`): **200 rows** (`seed = 42`), **18 columns** (exact schema match with full dataset).
Returners table (`data/processed/returners.parquet`): **312 rows** (`returns >= 5`, 96 / 96 team-seasons), **8 columns**.

## Outcome Breakdown by Season (Derived from `touchback` & `desc`)

| Season | Touchback | Returned | Short Kick (>20 yd line) | Out of Bounds | Onside (Excluded) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2024 | 1,880 | 976 | 21 | 18 | 54 |
| 2025 | 610 | 2,167 | 45 | 43 | 53 |
| 2026 | 394 | 1,977 | 42 | 31 | 46 |
| **Total** | **2,884** | **5,120** | **108** | **92** | **153** |

## Landing-Spot Parse Rate (`desc`)

| Season | Processed Kickoffs | Parsed | Parse Rate |
| --- | ---: | ---: | ---: |
| 2024 | 2,895 | 2,893 | 99.93% |
| 2025 | 2,865 | 2,864 | 99.97% |
| 2026 | 2,444 | 2,444 | 100.00% |
| **Total** | **8,204** | **8,201** | **99.96%** |

## Null & Integrity Checks

- **Duplicates on `(game_id, play_id)`:** `0`
- **Nulls in required columns** (`game_id`, `play_id`, `season`, `week`, `kicking_team`, `receiving_team`, `kick_distance`, `return_yards`, `touchback`, `desc`, `roof`, `score_differential`, `qtr`, `game_seconds_remaining`): `0`
- **Nullable columns:**
  - `first_scrimmage_yardline_100` / `first_scrimmage_ep`: `105` nulls (`1.28%` — return TDs, fumbles lost, and end-of-half/game kickoffs with no subsequent scrimmage play)
  - `temp` / `wind`: `4,064` nulls (`49.54%` — indoor/closed-roof stadiums and unreported games)
