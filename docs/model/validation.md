# Kickoff model validation

The holdout scored 559 kickoffs across 62 games.

| Partition | Weeks | Candidate kicks | Scored kicks | Scored games |
| --- | --- | ---: | ---: | ---: |
| Train | All available 2025 and 2026 weeks 1–12 | 4,693 | 4,317 | 464 |
| Test | 2026 weeks 13–17 | 616 | 559 | 62 |

Eligible kicks started at the kicking team's 35, landed in the end zone, deep, or middle, and had recorded first-scrimmage EP. Return touchdowns and lost fumbles can lack that outcome.

The model predicts receiving-team start EP at the observed spot. It fits season-by-spot intercepts and crossed team effects by spot with a ridge penalty of 25. The baseline uses the league mean by season and spot. Both use training data only.

| Metric (EP per kick) | Team model | League average | Difference (team − league) | 80% range for difference |
| --- | ---: | ---: | ---: | ---: |
| MAE | 0.328607 | 0.327451 | +0.001156 | [-0.003233, +0.005560] |
| RMSE | 0.427267 | 0.427975 | -0.000708 | [-0.004028, +0.002576] |
| Mean prediction error | 0.005480 | 0.009111 | -0.003631 | |

Ranges use the 10th and 90th percentiles of 2,000 paired whole-game resamples with fixed fits. Negative MAE and RMSE differences favor the team model. Mean prediction error is predicted EP minus observed EP.

Each kickoff has one observed spot. This holdout measures predictive accuracy at that spot. Alternate spots and matchup recommendation ranges cannot be validated from these outcomes.

[Machine-readable results](../../data/app/validation.json)

## Top-returner adjustment in app exports

Matchups and opponent-specific situation estimates use rank-one returners from [returners.parquet](../../data/processed/returners.parquet) for the latest season. Within each receiving team and landing spot, the adjustment compares drive-start EP after the top player's returns with EP after other players' returns. It shrinks the difference with a 25-kick penalty based on the effective sample of the two groups, then weights it by the share of eligible kicks historically returned by other players. Touchbacks and other nonreturns dilute the adjustment. Missing comparisons use zero.

Matchups recompute this adjustment in each whole-game bootstrap draw, with top-returner identities held fixed. Situation rows retain the league average and add opponent-specific EP and target rankings. Both estimates exclude plays without recorded drive-start EP. The adjustment is observational and can reflect differences in the kicks each player faced.

The holdout above evaluates the team-only model. The latest-season top-returner rankings use games after the training cutoff, so they were excluded from holdout scoring.
