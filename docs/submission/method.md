# Method

*Every `[X]` below marks a placeholder that will be filled with final numbers from our data pipeline and model outputs.*

## Data

Our analysis uses public nflverse play-by-play records covering the 2024, 2025, and 2026 NFL seasons, totaling `[X]` standard kickoff plays across `[X]` games. Because the goal is to evaluate normal kickoff placement, we remove declared onside kicks (`[X]` plays) and any play missing a recorded kick distance or starting field position (`[X]` plays).

Kickoff rules shifted meaningfully across these three seasons, so every play is tagged with the rule set active when it occurred. That lets us separate the 2024 trial year (`[X]`-yard standard touchback), the 2025 permanent rule change (`[X]`-yard standard touchback), and the 2026 updates (`[X]`-yard standard touchback, plus the `[X]`-yard touchback on kickoffs taken from the 50-yard line after penalties) rather than mixing eras with different incentives.

## How We Value a Landing Spot

Each kickoff is placed into one of five plain-language landing spots: End Zone, Deep Landing Zone, Mid Landing Zone, Short Kick (Penalty), or Out of Bounds. Instead of judging a kick only by return yards—which hides the penalty of giving away a deep touchback—we judge every landing spot by where the receiving team actually starts its 1st-and-10 drive and how many **Expected Points (EP)** that starting yard line is worth to the opponent.

From a kicking team's perspective, lower opponent EP is better. We express each landing spot's edge in points gained or lost per kickoff (`[X]` EP) and translate that into points per game (`[X]` pts/game, assuming roughly `[X]` kickoffs per game) compared with a baseline touchback. Because coaches also care about avoiding back-breaking plays, we pair each average edge with its downside risk—specifically the `[X]`% chance of giving up a `[X]`+ yard return or touchdown—so a target that saves a little on average but invites explosive returns is easy to spot.

## How We Adjust for Each Team

Raw league averages mix kick placement with personnel: a kick into the landing zone looks very different when covered by an elite special teams unit than when kicked to one of the league's most dangerous returners. To give coaches a recommendation tailored to Sunday's opponent, our model separates three pieces: the baseline value of each landing spot, the kicking team's coverage strength, and the receiving team's return strength.

Because individual teams only see about `[X]` kickoffs per season, single-year numbers can be noisy. We pull small-sample team estimates gently back toward the league average so one fluke return does not hijack a recommendation. Putting those adjusted unit ratings together with the landing-spot values produces a matchup-specific expected edge (`+[X]` pts/game) and a likely range (`[X]` to `[X]` pts/game). When the gap between the top two targets is small or their likely ranges overlap, the app flags the recommendation as a **Close Call** so staff can let wind, hang time, or kicker comfort break the tie.

## How We Test It

We test the model the same way a coach would judge it: by asking how well it predicts future games it has never seen. Using a time-ordered holdout split of `[X]` weeks (`[X]`% of games), we train only on earlier plays and check how closely predicted drive-start EP matches what actually happened on held-out kickoffs.

We measure prediction error using root-mean-squared error (`[X]` EP) and mean absolute error (`[X]` EP), comparing both against a simple league-average baseline (`[X]` EP). We also verify that our uncertainty ranges are honest—checking that `[X]`% likely ranges cover roughly `[X]`% of held-out outcomes—and run `[X]` automated unit tests to confirm rule-era touchback spots, landing-bucket boundaries, and stable rankings across resamples.

## Limits

Public play-by-play data tells us where kicks landed and how drives started, but it does not capture ball-tracking details like hang time, spin rate ("dirty" knuckleballs versus high-arc kicks), or exact sideline coordinates. Two kicks in the same landing bucket can behave very differently depending on trajectory and weather.

Coaching choices also create selection effects: teams do not pick landing spots at random, and weather, score, or a star returner can influence where they aim. Finally, rare outcomes—such as Short Kick or Out of Bounds penalties (`[X]` plays) and newer 2026 rule situations like 50-yard-line kickoffs (`[X]` plays)—have smaller sample sizes and wider ranges (`±[X]` pts/game), and valuing kickoffs by average opening-drive EP does not capture specialized end-of-half or two-minute-drill clock strategy.

## Credits

Play-by-play and Expected Points data come from the open-source **nflverse** project (`nflfastR` / `nflreadpy`). All 2024–2026 kickoff rule definitions and starting-spot changes are sourced from official **NFL Football Operations** rulebooks and **NFL.com** announcements (cataloged in `docs/data/rules.md`). This app was built for the AQX Datathon (`landing-zone`).
