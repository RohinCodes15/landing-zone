# Matchup Result Card Copy

Plain-language wording for the matchup result card, written for coaches and special teams staff. Dynamic values use `[Placeholder]` or `[X]` tokens until populated from model outputs.

## 1. Recommended Landing Spot

- **Section label:** `Best Target`
- **Primary line:** `Aim for the [Recommended Spot]` *(uses plain labels from `docs/submission/labels.md`: End Zone, Deep Landing Zone, Mid Landing Zone)*
- **Supporting line:** `Best expected field-position edge against [Opponent]’s return unit.`

## 2. Points per Game Gained

- **Metric label:** `Expected Edge`
- **Primary readout:** `+[X] pts / game`
- **Subtext:** `Points saved per game compared to kicking to the [Baseline Spot] (based on ~[X] kickoffs per game).`

## 3. Range

- **Metric label:** `Likely Range`
- **Readout:** `[Low] to [High] pts / game`
- **Subtext:** `Where the true edge likely sits once sample size and matchup noise are factored in.`

## 4. "Close Call" Label

*Show when the gap between the top two landing spots is small or their likely ranges overlap.*

- **Badge:** `Close Call`
- **Helper line:** `Nearly even with [Runner-Up Spot] ([X] pts / game apart)—let wind, hang time, or kicker comfort break the tie.`

## Example Card Layout

> **Best Target:** Aim for the **[Recommended Spot]**  
> **Expected Edge:** **+[X] pts / game** vs. [Baseline Spot]  
> **Likely Range:** `[Low] to [High] pts / game`  
> **Badge (when applicable):** `Close Call` — Nearly even with [Runner-Up Spot]; let wind, hang time, or kicker comfort break the tie.
