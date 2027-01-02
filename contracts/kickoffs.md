# Kickoffs Contract

- **Full dataset:** `data/processed/kickoffs.parquet`
- **Sample fixture (200 rows, seed 42):** `data/processed/fixtures/kickoffs_sample.parquet`
- **Grain:** One row per non-onside kickoff play (`play_type == "kickoff"` and `kickoff_attempt == 1`, excluding plays whose `desc` contains `onside`), 2024–2026 NFL seasons. Primary key: `(game_id, play_id)`.

## Fields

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
| `first_scrimmage_yardline_100` | `float64` | Yes | Yards from opponent's goal line on the receiving team's first scrimmage play of the drive (`null` if no scrimmage play occurred, e.g. return TD, fumble lost, or end of half/game). |
| `first_scrimmage_ep` | `float64` | Yes | nflverse expected points on the receiving team's first scrimmage play of the drive (`null` if no scrimmage play occurred). |
| `roof` | `string` | No | Stadium roof state (`outdoors`, `dome`, `closed`, `open`). |
| `temp` | `int32` | Yes | Game temperature in °F (`null` for indoor/unreported games). |
| `wind` | `int32` | Yes | Wind speed in mph (`null` for indoor/unreported games). |
| `score_differential` | `int32` | No | Score difference before the kickoff from the receiving team's perspective (`posteam_score - defteam_score`). |
| `qtr` | `int32` | No | Quarter number (`1`–`4`, `5` for overtime). |
| `game_seconds_remaining` | `int32` | No | Seconds remaining in the game (`0`–`3600`). |

## Returners Table (`data/processed/returners.parquet`)

- **Grain:** One row per main kick returner per team-season (`returns >= 5`, non-touchback kickoffs), 2024–2026 NFL seasons. Primary key: `(season, team, returner_id)`.

| Field | Type | Nullable | Description |
| --- | --- | --- | --- |
| `season` | `int32` | No | NFL season year (2024–2026). |
| `team` | `string` | No | Receiving team abbreviation. |
| `returner_id` | `string` | No | nflverse player ID (`kickoff_returner_player_id`). |
| `returner_name` | `string` | No | Returner display name (`kickoff_returner_player_name`). |
| `returns` | `int32` | No | Count of returned kickoffs in the season (`>= 5`). |
| `avg_start_yardline` | `float64` | No | Mean receiving-team drive start yard line from own goal line (`100 - first_scrimmage_yardline_100`). |
| `ep_added_per_return` | `float64` | No | Mean nflverse `epa` per kickoff return (receiving-team perspective; includes return TDs and lost fumbles). |
| `rank` | `int32` | No | 1-based rank within `(season, team)` ordered by `returns` desc, `avg_start_yardline` desc. |
