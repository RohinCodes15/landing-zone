# Kickoff model validation

The holdout scored 543 kickoffs across 61 games.

| Partition | Weeks | Candidate kicks | Scored kicks | Scored games |
| --- | --- | ---: | ---: | ---: |
| Train | All available 2025 and 2026 weeks 1–12 | 4,693 | 4,317 | 464 |
| Test | 2026 weeks 13–16 | 600 | 543 | 61 |

Eligible kicks started at the kicking team's 35, landed in the end zone, deep, or middle, and had recorded first-scrimmage EP. Return touchdowns and lost fumbles can lack that outcome.

The model predicts receiving-team start EP at the observed spot. It fits season-by-spot intercepts and crossed team effects by spot with a ridge penalty of 25. The baseline uses the league mean by season and spot. Both use training data only.

| Metric (EP per kick) | Team model | League average | Difference (team − league) | 80% range for difference |
| --- | ---: | ---: | ---: | ---: |
| MAE | 0.330966 | 0.328980 | +0.001986 | [-0.002368, +0.006296] |
| RMSE | 0.430221 | 0.430223 | -0.000002 | [-0.003186, +0.003159] |
| Mean prediction error | 0.006686 | 0.008865 | -0.002180 | |

Ranges use the 10th and 90th percentiles of 2,000 paired whole-game resamples with fixed fits. Negative MAE and RMSE differences favor the team model. Mean prediction error is predicted EP minus observed EP.

Each kickoff has one observed spot. This holdout measures predictive accuracy at that spot. Alternate spots and matchup recommendation ranges cannot be validated from these outcomes.

[Machine-readable results](../../data/app/validation.json)
