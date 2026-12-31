# Method Page Outline

*All real counts, rates, and model outputs use `[X]` placeholders until filled in from the final pipeline and model artifacts.*

## 1. Data
- **Source:** Official nflverse play-by-play data covering the 2024–2026 NFL seasons (`[X]` total kickoff plays across `[X]` games).
- **Inclusion criteria:** Regular-season (and `[X]` postseason, if included) standard kickoffs; declared onside kicks (`[X]` plays) and plays with missing kick/spot data (`[X]` plays) are excluded.
- **Rule eras:** Each kickoff is tagged by season rule set—2024 (30-yard touchback), 2025 (35-yard touchback), and 2026 (35-yard touchback, 20-yard touchback from the 50-yard line)—so comparisons reflect the active rules.

## 2. How Landing Spots Are Valued
- **Landing buckets:** Every kickoff is grouped into one of five plain-language landing spots: End Zone, Deep Landing Zone, Mid Landing Zone, Short Kick (Penalty), or Out of Bounds.
- **Outcome metric:** Each landing spot is valued by the receiving team's resulting starting yard line and **Expected Points (EP)** at the start of the drive (1st-and-10), plus the net EP difference (`[X]` EP) relative to a touchback baseline.
- **Trade-off view:** Average value is paired with distribution/tail risk (e.g., `[X]`% chance of a 40+ yard return or touchdown) so coaches can see both expected savings and downside risk.

## 3. Team Effects
- **Why adjust for teams:** Raw averages mix kick placement with who is kicking, covering, and returning.
- **Adjustment approach:** We estimate team-level kicking/coverage effects and opponent return-unit effects using a `[X]` model (with shrinkage/regularization for small samples of `[X]` kicks per team-season).
- **Interpretation:** Reported team numbers show how many yards or EP (`[X]`) a team gains or loses per kickoff compared to an average NFL unit facing the same landing spot.

## 4. Limits
- **Play-by-play precision:** Public play-by-play logs record kick distance and return outcomes but do not include ball-tracking hang time, spin rate ("dirty" vs. standard kicks), or exact lateral coordinates.
- **Sample size & selection:** Rarely targeted buckets (such as Short Kick or Out of Bounds, `[X]` plays) have wider uncertainty intervals (`±[X]` EP), and coaches choose landing spots strategically based on score, wind, and opponent returner.
- **Rule evolution:** 2026 rule changes (such as the 50-yard-line touchback spot) have smaller sample sizes (`[X]` plays) than full 2024–2025 seasons.

## 5. Credits
- **Play-by-play & EP data:** nflverse (`nflfastR` / `nflreadpy` public NFL play-by-play datasets).
- **Rule references:** Official NFL Football Operations rulebooks and NFL.com rule announcements (see `docs/data/rules.md`).
- **Project team:** Built for the AQX Datathon (`landing-zone` kickoff analytics app).
