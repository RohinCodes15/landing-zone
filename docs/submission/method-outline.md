# Method Page Outline

*All real counts, rates, and model outputs use `[X]` placeholders until filled in from the final pipeline and model artifacts.*

## 1. Data
- **Source:** Public nflverse play-by-play data covering the 2024–2026 NFL seasons (`[X]` kickoff plays across `[X]` games).
- **Filtering:** Standard kickoffs only; declared onside kicks (`[X]` plays) and plays missing kick or spot fields (`[X]` plays) are excluded.
- **Rule tags:** Every play is tagged by its active season rule set—2024 (`[X]`-yard touchback), 2025 (`[X]`-yard touchback), and 2026 (`[X]`-yard touchback; `[X]`-yard touchback from the 50-yard line).

## 2. How We Value a Landing Spot
- **Landing buckets:** Each kick is assigned to one of five plain-language landing spots: End Zone, Deep Landing Zone, Mid Landing Zone, Short Kick (Penalty), or Out of Bounds.
- **Core metric:** Each spot is scored by the receiving team's resulting starting yard line and **Expected Points (EP)** at 1st-and-10, reported as points gained or lost per kickoff (`[X]` EP) and per game (`[X]` pts/game, assuming `[X]` kickoffs per game) relative to a touchback baseline.
- **Risk check:** Alongside the average edge, we track tail outcomes—such as `[X]`% chance of a `[X]`+ yard return or touchdown—so coaches see both expected value and downside risk.

## 3. How We Adjust for Each Team
- **Why adjust:** Raw landing-spot averages blend where the ball lands with the quality of the kicking/coverage unit and the opposing return unit.
- **Team-effect model:** We separate kicking-team coverage strength and receiving-team return strength while shrinking small samples (`[X]` kicks per team-season) toward the league average.
- **Matchup output:** Combining the kicking unit, opposing return unit, and landing spot produces a matchup-specific expected edge (`+[X]` pts/game) and likely range (`[X]` to `[X]` pts/game).

## 4. How We Test It
- **Out-of-sample split:** We hold out `[X]` weeks / `[X]`% of games (time-ordered split so future plays never leak into training) and evaluate predicted starting EP against actual drive-start EP.
- **Accuracy & calibration:** We compare root-mean-squared error (`[X]` EP) and mean absolute error (`[X]` EP) against a league-average baseline (`[X]` EP), and check that `[X]`% uncertainty intervals cover `[X]`% of held-out matchups.
- **Sanity & unit checks:** Automated tests (`[X]` passing tests) verify rule-era touchback spots, landing-bucket boundaries, and stable rankings across resamples.

## 5. Limits
- **No ball-tracking telemetry:** Play-by-play data lacks hang time, spin rate ("dirty" vs. standard kicks), and exact lateral field coordinates.
- **Selection & small samples:** Coaches choose landing spots based on wind, score, and returner, and rare buckets (Short Kick, Out of Bounds; `[X]` plays) or newer 2026 rules (`[X]` plays) carry wider ranges (`±[X]` pts/game).
- **Drive-start proxy:** Valuing kickoffs by opening-drive EP captures average scoring impact, not game-specific late-clock or two-minute-drill strategy.

## 6. Credits
- **Play-by-play & EP data:** nflverse (`nflfastR` / `nflreadpy` public NFL datasets).
- **Rule references:** Official NFL Football Operations rulebooks and NFL.com rule announcements (see `docs/data/rules.md`).
- **Project team:** Built for the AQX Datathon (`landing-zone` NFL kickoff analytics app).
