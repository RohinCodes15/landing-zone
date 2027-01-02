# Data & Model Handoff Audit

Audit of Codex's app JSON artifacts (`data/app/depth_curve.json`, `data/app/teams.json`, `data/app/matchups.json`) against `data/processed/kickoffs.parquet` (8,188 non-onside kickoffs across 2024–2026; 8,083 with non-null `first_scrimmage_ep`).

## Summary

| Artifact | Count Match vs `kickoffs.parquet` | `< 20` Kicks Unflagged? | Status |
| --- | --- | --- | --- |
| `data/app/depth_curve.json` | **No** — built from 200-row fixture (`kickoffs_sample.parquet`), no `n` field | **Yes** — 3 of 5 bins (`middle`, `short`, `out_of_bounds`) rest on `n = 2` | **Action required** |
| `data/app/teams.json` | **Subset match** — `sum = 5,117` (returned kicks only, not all 8,188 kickoffs) | **No** — `min(return_n) = 128`, `min(coverage_n) = 106` | **Clarify scope** |
| `data/app/matchups.json` | **No `n` field** — 992 model-estimated pairs (`32 × 31`) | **Yes (direct pairs)** — 897 / 992 pairs have `< 20` direct kickoffs (`104` have `0`) | **Flag or label as pooled** |

## 1. `data/app/depth_curve.json`

- **Finding:** Generated from the 200-row fixture (`kickoffs_sample.parquet`, commit `831cd50`) instead of `kickoffs.parquet`, and omits kick counts (`n`) and low-sample flags.
- **Proof:** `middle` (`0.998402`) and `short` (`1.769297`) match the 200-row fixture's `first_scrimmage_ep` means to 6 decimal places.
- **Unflagged `< 20` bins in fixture:**
  - `middle`: `n = 2` (fixture EP `0.998402` vs full `kickoffs.parquet` `n = 216`, EP `1.171872`)
  - `short`: `n = 2` (fixture EP `1.769297` vs full `kickoffs.parquet` `n = 108`, EP `1.530120`)
  - `out_of_bounds`: `n = 2` (JSON EP `1.783171` vs full `kickoffs.parquet` `n = 91`, EP `1.294890`)
- **Impact:** Using the 2-kick fixture bin makes `middle` appear to be the best landing spot (`0.998402`), reversing the full-dataset ordering (`end_zone`: `1.041349` on `n = 3,693`; `deep`: `1.060238` on `n = 3,972`; `middle`: `1.171872` on `n = 216`; 3 unparsed rows).
- **Fix for Codex:** Rebuild `depth_curve.json` on full `data/processed/kickoffs.parquet` (where all 5 bins have `n >= 91`) and add `n` (kick count) and `low_sample` (`n < 20`) to each bin.

## 2. `data/app/teams.json`

- **Finding:** 32 teams, `sum(return_n) = 5,117`, `sum(coverage_n) = 5,117`. Every team clears the 20-kick floor (`min(return_n) = 128` for `MIN`; `min(coverage_n) = 106` for `MIA`).
- **Count reconciliation:** Does not equal total kickoffs (`8,188`) or all non-touchbacks (`5,304`). It matches returned kickoffs (`~touchback` with `return_yards > 0`: `5,099`, plus `no gain`: `3`, plus `muffs`: `15` = `5,117`), excluding touchbacks (`2,884`) and non-returned/OOB/short kicks (`187`).
- **Fix for Codex:** Document that `return_n` and `coverage_n` count returned kickoffs only (not total kickoffs per team), or also include total kickoff counts if the UI displays total volume.

## 3. `data/app/matchups.json`

- **Finding:** 992 ordered `(kicking_team, opponent)` pairs (`32 × 31`) with `best_landing_spot` (`deep`: 506, `end_zone`: 449, `middle`: 37), `points_per_game_gained`, `range_80`, and `close_call` (`863` true, `129` false). Contains no kick count field and no low-sample flag.
- **Direct kickoff counts in `kickoffs.parquet`:**
  - `0` kicks: `104` pairs
  - `1–19` kicks: `793` pairs
  - `>= 20` kicks: `95` pairs
  - Total `< 20` direct kicks: **897 / 992 pairs (90.4%)**, median `6`, max `40`.
- **Context:** Recommendations come from the partially pooled team-rating model (where each team's underlying `return_n` / `coverage_n` is `>= 106`), not raw head-to-head kickoff averages. However, `close_call` only flags interval overlap, not sample size.
- **Fix for Codex:** Add `direct_n` (or `model_estimated: true`) and a low-sample flag for pairs with `< 20` direct kickoffs so downstream UI copy does not imply large head-to-head samples.

---

## Devpost Number Audit (2027-01-01)

Full test suite status: **39 / 39 passed** (`pipeline` pytest: `27/27`, `model` pytest: `1/1`, `apps/web` node tests: `11/11`).

Checked every number in `docs/submission/devpost.md` against `data/app/depth_curve.json` and `data/app/validation.json`.

### 1. Mismatches vs `data/app/depth_curve.json` (all 5 landing spots stale from old 200-row fixture)

| Field (`devpost.md` lines) | `devpost.md` Value | `data/app/depth_curve.json` Value |
| --- | ---: | ---: |
| `middle` (`avg_opponent_start_ep`, L11, L29) | `0.998402` | `1.174625` (`n = 216`) |
| `deep` (`avg_opponent_start_ep`, L11, L29) | `1.026336` | `1.058024` (`n = 4,002`) |
| `end_zone` (`avg_opponent_start_ep`, L11, L29) | `1.091105` | `1.06905` (`n = 3,488`) |
| `short` (`avg_opponent_start_ep`, L11, L29, L34) | `1.769297` | `1.523748` (`n = 109`) |
| `out_of_bounds` (`avg_opponent_start_ep`, L11, L29, L34) | `1.783171` | `1.453421` (`n = 77`) |

- **Narrative impact:** `devpost.md` currently ranks `middle` (`0.998402`) as best and `end_zone` (`1.091105`) as worst of the legal targets, whereas `data/app/depth_curve.json` ranks `deep` (`1.058024`) best, `end_zone` (`1.06905`) second, and `middle` (`1.174625`) worst of the three legal targets.

### 2. Mismatches vs `data/app/validation.json` (15 values slightly stale)

| Metric (`devpost.md` lines) | `devpost.md` Value | `data/app/validation.json` Value |
| --- | ---: | ---: |
| Train `deep` count (L24) | `2,983` | `2,984` |
| Train `middle` count (L24) | `161` | `160` |
| Team-model MAE (L30) | `0.331055` | `0.330966` |
| League-average MAE (L30) | `0.329068` | `0.32898` |
| MAE difference (L30) | `0.001987` | `0.001986` |
| MAE 80% range low (L30, L34) | `-0.00235` | `-0.002368` |
| MAE 80% range high (L30, L34) | `0.006269` | `0.006296` |
| Team-model RMSE (L30) | `0.43036` | `0.430221` |
| League-average RMSE (L30) | `0.430315` | `0.430223` |
| RMSE difference (L30) | `0.000045` | `-0.000002` (`-2e-06`) |
| RMSE 80% range low (L30, L34) | `-0.003134` | `-0.003186` |
| RMSE 80% range high (L30, L34) | `0.003191` | `0.003159` |
| Team-model bias (L30) | `0.006695` | `0.006686` |
| League-average bias (L30) | `0.008728` | `0.008865` |
| Bias difference (L30) | `-0.002034` | `-0.00218` |

### 3. Unfilled `[X]` Placeholders Still in `docs/submission/devpost.md`

- L5: `the [X]-yard line instead of the old [X]-yard line` (2 placeholders)
- L12: `([X] pts/game)`
- L18: `([X] automated tests)` (currently `39` total: `27` pipeline, `1` model, `11` web)
- L38–L40: `[X] additional features`, `[X]+ yard explosive-return risk`, `[X] minutes after play-by-play publication` (3 placeholders)

---

## Matchup Edge Questions for Codex (2027-01-01)

`pipeline/build_matchup_details.py` repeats the point estimate in `export_app.py` and matches all 992 edges. It adds kicks per game, edge per kick and the runner-up spot in `data/app/matchup_details.json`. No model output changed. **Run it after every `export_app.py` run**, or the web tests fail.

1. **Baseline:** the edge compares a spot's average with a sure touchback to the 35 (`1.189` EP), not with a typical end-zone kick (about `1.07`, because 38% are returned). An average kick therefore already looks about `0.11` per kick better. Should the baseline be the league-average kick or the runner-up spot instead?
2. **Scale:** the edge is then multiplied by 3.7 to 6.3 kickoffs a game, so it reaches `+2.2` points a game (`0.39` a kick). Is that believable when the team model did not beat league averages in the holdout?
3. **Close calls:** `close_call` is true for 851 of 992 matchups (86%), including all 31 for Buffalo. The rule is that another spot wins in at least 10% of bootstrap draws. That may be too loose. Would 25%, or a gap per kick, separate real toss-ups better?
