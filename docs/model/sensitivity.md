# Kickoff model sensitivity

The checks use 2,222 eligible 2026 kicks through week 16 and compare all 992 ordered matchups. The production model uses the 10-yard deep–middle split, a ridge penalty of 25 for each team effect, and bootstrap seed 42. Points per game are measured against a standard 35-yard touchback.

## Minimum kicks per landing bin

Each floor applies to the league-wide count of eligible kicks for a landing target. The model fit stays fixed and bins below the floor are removed from the recommendation choices. Counts are for the 2026 matchup fit.

The end-zone, deep, and middle bins contain 502, 1,646, and 74 eligible kicks, respectively.

| Minimum kicks | Picks (end zone / deep / middle) | Changed picks | Mean absolute edge shift (points/game) | Max shift (points/game) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 456 / 509 / 27 | 0 | 0.0000 | 0.0000 |
| 20 | 456 / 509 / 27 | 0 | 0.0000 | 0.0000 |
| 50 | 456 / 509 / 27 | 0 | 0.0000 | 0.0000 |
| 100 | 471 / 521 / 0 | 27 | 0.0026 | 0.2844 |

The 20- and 50-kick floors retain all targets. The 100-kick floor removes middle. These counts describe pooled league support. Individual team and opponent effects rely on partial pooling.

## Landing-bin boundary

Each variant refits the model with a different inclusive upper yard line for deep. The goal line and the 20-yard landing-zone edge stay fixed. Held-out MAE is measured on the same 2026 weeks 13 onward under the variant classifier. A positive MAE difference favors the league baseline.

| Deep through yard line | Eligible kicks (deep / middle) | Picks (end zone / deep / middle) | Changed picks | Mean absolute edge shift (points/game) | Max shift (points/game) | Holdout MAE difference (EP) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 1527 / 193 | 392 / 489 / 111 | 145 | 0.0492 | 0.8256 | +0.001376 |
| 10 | 1646 / 74 | 456 / 509 / 27 | 0 | 0.0000 | 0.0000 | +0.001986 |
| 12 | 1693 / 27 | 425 / 455 / 112 | 126 | 0.0335 | 0.3596 | +0.001182 |

## Bootstrap seed

Each seed uses 1,000 whole-game resamples for matchup ranges and 2,000 paired held-out game resamples for validation. The matchup point estimates and target choices were identical across seeds. Endpoint shifts are absolute changes versus seed 42 across both bounds of each 80% range. Zero changes count the ranges whose inclusion of zero changed.

| Seed | Median endpoint shift | 95th percentile shift | Max shift | Close-call flips | Zero changes | Validation MAE difference range (EP) | Validation RMSE difference range (EP) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 42 | 0.0000 | 0.0000 | 0.0000 | 0 | 0 | [-0.002368, +0.006296] | [-0.003186, +0.003159] |
| 7 | 0.0180 | 0.0577 | 0.1308 | 15 | 7 | [-0.002318, +0.006613] | [-0.003251, +0.003283] |
| 2026 | 0.0172 | 0.0539 | 0.1150 | 15 | 10 | [-0.002437, +0.006218] | [-0.003170, +0.003139] |

Endpoint shifts are in points per game. Both validation error-difference ranges include zero for every seed. Treat closely ranked targets and flags near the 10% reversal cutoff as sensitive to resampling.

Data snapshot SHA-256: `af9a38def9dab935da1c27e4c099c885c277875b4ef122e0b8cd028246914841`. [Processed kickoff data](../../data/processed/kickoffs.parquet)
