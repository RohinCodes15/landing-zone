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
