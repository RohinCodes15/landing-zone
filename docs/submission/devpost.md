# Landing Zone — Devpost Submission

## Inspiration

The NFL's Dynamic Kickoff overhaul turned the kickoff from a near-automatic touchback into a high-leverage field-position decision. When sending a ball into the end zone hands the opponent a much better starting spot (the `[X]`-yard line instead of the old `[X]`-yard line), special teams coaches face a concrete weekly trade-off: aim for the landing zone to pin the opponent deeper, or risk a costly short-kick or out-of-bounds penalty. We built **Landing Zone** to translate public NFL play-by-play data into a clear, coach-ready tool that shows exactly how much each landing spot is worth in Expected Points (EP) and when a matchup is truly a close call.

## What It Does

Landing Zone helps coaches, analysts, and fans explore kickoff placement strategy across the `2025` and `2026` NFL seasons:

- **Field Diagram & Landing-Spot Depth Curve:** Visualizes average opponent starting Expected Points (`avg_opponent_start_ep`) across all five plain-language landing spots—**Mid Landing Zone** (`0.998402` EP), **Deep Landing Zone** (`1.026336` EP), **End Zone** (`1.091105` EP), **Short Kick (Penalty)** (`1.769297` EP), and **Out of Bounds** (`1.783171` EP).
- **Matchup Explorer & Coach Card:** Lets users pick any kicking team and receiving team to view a recommended target, expected points gained per game (`[X]` pts/game), a likely range, and a **Close Call** label whenever two targets are nearly even.
- **Transparent Method & Validation:** Shows out-of-sample test performance side by side with a league-average baseline so users can see both where the signal is strong and where uncertainty remains.

## How We Built It

- **Data Pipeline (`pipeline/`):** A Python (`uv`) pipeline ingests public nflverse play-by-play data into `data/processed/kickoffs.parquet`, tagging each play with its landing spot and receiving team's first-scrimmage Expected Points (`first_scrimmage_ep`).
- **Modeling & Validation (`model/`):** A Python modeling package tested with `pytest` (`[X]` automated tests) fits crossed kicking- and receiving-team effects by landing spot with season-by-spot intercepts and a ridge penalty of `25`. We trained on `2025` Weeks `1`–`22` and `2026` Weeks `1`–`12` (`4,317` scored kickoffs across `464` games out of `4,693` candidates) and evaluated on a strict time-ordered holdout of `2026` Weeks `13`–`16` (`543` scored kickoffs across `61` games out of `600` candidates), using a `2,000`-replicate paired-game bootstrap (seed `42`) to estimate uncertainty.
- **Web App (`apps/web/`):** A Next.js, React, TypeScript, and Tailwind CSS frontend reads precomputed JSON artifacts (`data/app/depth_curve.json`, `data/app/validation.json`, `teams.json`, and `matchups.json`) to render fast, interactive field diagrams and matchup cards.

## Challenges We Ran Into

- **Cleaning messy kickoff descriptions:** Parsing reliable landing spots and kick origins required excluding `59` training plays (`5` test plays) missing `first_scrimmage_ep`, `59` training plays (`9` test plays) with nonstandard or unparsed kick origins, and `258` training plays (`43` test plays) with penalty or unknown landing spots.
- **Skewed sample sizes across landing spots:** Teams strongly favored deep landing-zone kicks (`2,983` train / `408` test) and end-zone kicks (`1,173` train / `113` test), while middle-of-the-landing-zone kicks were much rarer (`161` train / `22` test), making team-level estimates in thinner buckets noisy.
- **Honest out-of-sample evaluation:** Rather than cherry-picking in-sample fits, we held out `2026` Weeks `13`–`16` and compared our team-effect model directly against a season-by-spot league-average baseline.

## Accomplishments That We're Proud Of

- **Quantifying the landing-spot payoff:** Our depth curve cleanly captures the field-position cost of missing the landing zone—moving from Mid (`0.998402` EP) or Deep (`1.026336` EP) to End Zone (`1.091105` EP), and spiking sharply on Short (`1.769297` EP) and Out of Bounds (`1.783171` EP) kicks.
- **Rigorous, transparent validation:** We published the full holdout comparison right in the app—showing a team-model MAE of `0.331055` EP vs. `0.329068` EP for the league-average baseline (difference `0.001987` EP; `80`% paired-game bootstrap range `-0.00235` to `0.006269`), RMSE of `0.43036` EP vs. `0.430315` EP (difference `0.000045` EP; `80`% range `-0.003134` to `0.003191`), and bias of `0.006695` EP vs. `0.008728` EP (difference `-0.002034` EP).
- **Coach-first communication:** Every chart label, metric explainer, and matchup card is written in plain football language, surfacing uncertainty ranges and **Close Call** badges instead of overconfident single-point claims.

## What We Learned

Where a kick lands drives a far larger, more reliable swing in opponent starting EP than single-season team splits. Because the `80`% paired-game bootstrap intervals for our ridge-penalized team model versus the league-average baseline straddle zero (`-0.00235` to `0.006269` MAE and `-0.003134` to `0.003191` RMSE), honest regularization and explicit "Close Call" communication are essential—coaches should prioritize avoiding Short (`1.769297` EP) and Out of Bounds (`1.783171` EP) mistakes and targeting the landing zone over chasing small, noisy team-specific splits.

## What's Next for Landing Zone

- **Incorporate tracking & weather context:** Add wind speed, stadium roof/surface, hang time, and spin/trajectory ("dirty" knuckleball vs. standard kicks) once tracking or weather feeds are connected (`[X]` additional features).
- **Model return-tail & clock scenarios:** Extend opening-drive EP to capture end-of-half, late-game score-differential, and `[X]`+ yard explosive-return risk.
- **Live weekly updates:** Automate weekly refreshes during the NFL season so coaches and fans get updated matchup cards after every week's games (`[X]` minutes after play-by-play publication).
