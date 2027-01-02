# Returner-adjusted kickoff model sensitivity

The checks use 2,238 eligible 2026 kicks through week 17 and compare all 992 ordered matchups and 2,720 opponent-specific situation picks. The production model uses the 10-yard deep–middle split, a ridge penalty of 25 for each team effect, and bootstrap seed 42. Points per game are measured against a standard 35-yard touchback. Opponent adjustments use the same rank-one returner from returners.parquet across variants. The final exports use production settings.

## Minimum kicks per landing bin

Each floor applies to the league-wide count of eligible kicks for a landing target. The model fit stays fixed and bins below the floor are removed from the recommendation choices. The same 2026 league counts gate choices in both exports.

The end-zone, deep, and middle bins contain 503, 1,661, and 74 eligible kicks, respectively.

| Minimum kicks | Picks (end zone / deep / middle) | Changed picks | Mean absolute edge shift (points/game) | Max shift (points/game) | Changed situation picks |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 462 / 504 / 26 | 0 | 0.0000 | 0.0000 | 0 |
| 20 | 462 / 504 / 26 | 0 | 0.0000 | 0.0000 | 0 |
| 50 | 462 / 504 / 26 | 0 | 0.0000 | 0.0000 | 0 |
| 100 | 477 / 515 / 0 | 26 | 0.0024 | 0.3347 | 53 |

The 20- and 50-kick floors retain all targets. The 100-kick floor removes middle. These counts describe pooled league support. Individual team and opponent effects rely on partial pooling.

## Landing-bin boundary

Each variant refits the model and returner adjustment with a different inclusive upper yard line for deep. The goal line and the 20-yard landing-zone edge stay fixed. Held-out MAE is measured on the same 2026 weeks 13 onward under the variant classifier using the team-only holdout. A positive MAE difference favors the league baseline.

| Deep through yard line | Eligible kicks (deep / middle) | Picks (end zone / deep / middle) | Changed picks | Mean absolute edge shift (points/game) | Max shift (points/game) | Changed situation picks | Holdout MAE difference (EP) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 1541 / 194 | 385 / 483 / 124 | 162 | 0.0545 | 0.8368 | 301 | +0.000854 |
| 10 | 1661 / 74 | 462 / 504 / 26 | 0 | 0.0000 | 0.0000 | 0 | +0.001156 |
| 12 | 1708 / 27 | 420 / 451 / 121 | 126 | 0.0340 | 0.3621 | 358 | +0.000338 |

## Bootstrap seed

Each seed uses 1,000 whole-game resamples for matchup ranges and 2,000 paired held-out game resamples for the team-only validation. Each matchup draw recomputes the returner adjustment. Situation estimates use no bootstrap. The matchup point estimates and target choices were identical across seeds. Endpoint shifts are absolute changes versus seed 42 across both bounds of each 80% range. Zero changes count the ranges whose inclusion of zero changed.

| Seed | Median endpoint shift | 95th percentile shift | Max shift | Close-call flips | Zero changes | Validation MAE difference range (EP) | Validation RMSE difference range (EP) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 42 | 0.0000 | 0.0000 | 0.0000 | 0 | 0 | [-0.003233, +0.005560] | [-0.004028, +0.002576] |
| 7 | 0.0185 | 0.0598 | 0.1157 | 29 | 11 | [-0.002988, +0.005452] | [-0.003869, +0.002607] |
| 2026 | 0.0200 | 0.0623 | 0.1164 | 28 | 10 | [-0.003162, +0.005366] | [-0.004002, +0.002352] |

Endpoint shifts are in points per game. Both validation error-difference ranges include zero for every seed. Treat closely ranked targets and flags near the 10% reversal cutoff as sensitive to resampling.

Returner data SHA-256 is `c41e3862719cd3e1a6feb10953b3520892d0aab0178594114d880b65d6e45e7a`.

Kickoff data SHA-256 is `9425a315c89a181b1ff904943531956e66b9f2b1ee19f73b19681e1d2a9c4fdd`. [Processed kickoff data](../../data/processed/kickoffs.parquet)
