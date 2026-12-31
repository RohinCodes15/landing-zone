# Kickoff model validation

The team model had higher mean absolute error and higher root mean squared error than the league-average baseline on the 2026 holdout.

## Split and eligibility

| Partition | Seasons and weeks | Candidate kicks | Scored kicks | Scored games |
| --- | --- | ---: | ---: | ---: |
| Train | All available 2025 and 2026 weeks 1–12 | 4,693 | 4,317 | 464 |
| Test | 2026 weeks 13–16, through the last available week | 600 | 543 | 61 |

The source is [the processed kickoff dataset](../../data/processed/kickoffs.parquet). Eligible plays were standard 35-yard-line kicks classified by the app as end zone, deep, or middle with finite receiving-team first-scrimmage EP. This excludes penalty and unknown buckets and plays without a recorded drive start, which can include return touchdowns or lost fumbles. The held-out set contained 113 end-zone, 408 deep, and 22 middle kicks.

## Models and results

The team model predicts receiving-team first-scrimmage EP for the **observed** landing spot. It fits an intercept for each season and spot, plus kicking-team and receiving-team effects for each spot. A ridge penalty of 25 shrinks each team effect toward zero. The baseline uses the training league mean EP for the same season and spot. Both models were fit on training plays only and scored on the same held-out kicks.

| Metric (EP per kick) | Team model | League average | Difference (team − league) | 80% range for difference |
| --- | ---: | ---: | ---: | ---: |
| MAE | 0.331055 | 0.329068 | +0.001987 | [-0.002350, +0.006269] |
| RMSE | 0.430360 | 0.430315 | +0.000045 | [-0.003134, +0.003191] |
| Mean prediction error | +0.006695 | +0.008728 | -0.002034 | |

The ranges are the 10th and 90th percentiles from 2,000 paired resamples of whole held-out games with the fitted models held fixed. Negative MAE and RMSE differences favor the team model. Mean prediction error is predicted minus observed EP.

This holdout measures drive-start EP accuracy at observed spots. Since each kickoff has one observed landing spot, the data cannot measure what would have happened at an alternate spot or validate the matchup recommendation ranges.

[Machine-readable results](../../data/app/validation.json)
