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
