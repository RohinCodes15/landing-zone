# One-Page Printable Matchup Scouting Sheet

Wording and page layout spec for a single-page (US Letter, 8.5" × 11") printable kickoff scouting report that a special teams coordinator can print and hand out in meeting rooms or carry on the sideline.

Dynamic values use `[Placeholder]` or `[X]` tokens until populated from app outputs. Landing-spot names and matchup card copy stay aligned with `docs/submission/labels.md`, `docs/submission/matchup-copy.md`, and `docs/submission/explainers.md`.

---

## Page Layout & Print Rules

- **Format:** 1 page, US Letter portrait (8.5" × 11"), `0.5"` margins all around, no overflow onto page 2.
- **Ink & Contrast:** Print-safe grayscale hierarchy (dark text on white background, light gray fills, crisp `1pt` borders) so the sheet stays legible on black-and-white team printers.
- **Visual Hierarchy (Top to Bottom):**
  1. **Header Strip** (~8% height) — Matchup, week, venue/roof, and data window.
  2. **The Call (Hero Callout Box)** (~16% height) — Recommended landing spot, expected edge, likely range, and conditional `Close Call` badge.
  3. **Middle Two-Column Band** (~46% height)
     - **Left Column (58% width):** Horizontal field diagram (end zone to 20-yard landing zone) + compact 3-row target comparison table.
     - **Right Column (42% width):** Opponent return unit profile + kicker/coverage profile + 3 short Coaching Keys.
  4. **Situational Adjustments Row** (~18% height) — 3 equal-width cards for late-game and weather tweaks.
  5. **Footer & Sideline Notes** (~12% height) — One-line EP key, data note, and a lined box for handwritten coach notes.

---

## Section-by-Section Wording

### 1. Header Strip

- **Title (left):** `[Kicking Team] vs. [Opponent] — Kickoff Scouting Sheet`
- **Subtitle (left):** `Week [X] · [Date] · [Stadium] ([Outdoor / Dome], [Surface])`
- **Metadata (right):** `2024–2026 Dynamic Kickoff Rules · Updated [Date]`

---

### 2. The Call (Hero Callout Box)

- **Section label:** `BEST TARGET`
- **Primary line:** `Aim for the [Recommended Spot]` *(End Zone, Deep Landing Zone, or Mid Landing Zone)*
- **Supporting line:** `Best expected field-position edge against [Opponent]’s return unit.`
- **Stat 1 — `Expected Edge`:** `+[X] pts / game` — `Saved vs. kicking to the [Baseline Spot] (~[X] kickoffs / game).`
- **Stat 2 — `Likely Range`:** `[Low] to [High] pts / game` — `Accounts for sample size and week-to-week matchup noise.`
- **Conditional Badge (show only when top two spots are close or ranges overlap):**
  - **Badge:** `CLOSE CALL`
  - **Helper line:** `Nearly even with [Runner-Up Spot] ([X] pts / game apart)—let wind, hang time, or kicker comfort break the tie.`

---

### 3. Left Column: Field Diagram & Target Comparison

- **Section heading:** `Landing Spot Breakdown`
- **Field diagram caption:** `Shaded zones show where the kick lands—from the end zone through the 20-yard landing zone to short or out-of-bounds penalties. Darker shading marks the stronger field-position edge for the kicking team.`
- **Comparison Table (ranked best to worst):**

| Target | Avg. Opponent Start | Expected Edge | Likely Range | Notes |
| --- | --- | --- | --- | --- |
| `[Rank 1 Spot]` *(Best)* | Own `[X]`-yd line | `+[X] pts / game` | `[Low]` to `[High]` | `[Short note, e.g., Limits return lane]` |
| `[Rank 2 Spot]` | Own `[X]`-yd line | `[+/-X] pts / game` | `[Low]` to `[High]` | `[Short note, e.g., Close second]` |
| `[Rank 3 Spot]` | Own `[X]`-yd line | `[+/-X] pts / game` | `[Low]` to `[High]` | `[Short note, e.g., Gives up touchback spot]` |

- **Penalty reminder line (below table):** `Avoid Short Kick (before 20-yd line) and Out of Bounds—both hand [Opponent] penalty field position.`

---

### 4. Right Column: Matchup Profile & Coaching Keys

- **Section heading:** `Matchup Snapshot`
- **Opponent Return Unit (`[Opponent]`):**
  - `Primary Returner:` `[Returner Name]` (`[X]` returns, `[X]` yds avg, `[X]` returns of 40+ yds)
  - `Return Tendency:` `Returns [X]% of landing-zone kicks; [X]% touchback rate on end-zone kicks.`
  - `Avg. Drive Start Allowed:` `Own [X]-yd line (NFL avg: Own [X]-yd line).`
- **Our Kickoff Unit (`[Kicking Team]`):**
  - `Kicker:` `[Kicker Name]` (`[X]%` landing-zone rate, `[X]%` touchback rate)
  - `Coverage Unit:` `Allows [X] yds / return (rank #[X] of 32).`
- **Subheading:** `Coaching Keys` *(3 bullet max, one line each)*
  - `Primary plan:` `[e.g., Drive kicks into the Deep Landing Zone to force a return from near the goal line.]`
  - `Watch for:` `[e.g., [Returner Name]’s cutback speed to the field side—keep outside contain disciplined.]`
  - `Fallback:` `[e.g., If wind pushes kicks short, shift to [Runner-Up Spot] rather than risking a short-kick penalty.]`

---

### 5. Situational Adjustments Row (3-Column Strip)

- **Section heading:** `Sideline Adjustments`

1. **Protecting a Late Lead**
   - `Recommended shift:` `[Situational Target]`
   - `Coach note:` `Prioritize eliminating explosive returns over squeezing an extra yard of average field position.`
2. **Into Wind / Cold Weather**
   - `Recommended shift:` `[Situational Target]`
   - `Coach note:` `Build in a cushion past the 20-yard line so gusts do not turn a Mid Landing Zone kick into a short-kick penalty.`
3. **Trailing Late / Need a Stop**
   - `Recommended shift:` `[Situational Target]`
   - `Coach note:` `Target the zone with the highest chance of pinning [Opponent] behind their own 25-yard line.`

---

### 6. Footer & Sideline Notes

- **Metric key (1 line):** `Expected Points (EP) estimates how many net points the receiving team is projected to score next from a given yard line—lower opponent EP means a better kickoff for us.`
- **Data & judgment note (1 line):** `Based on [Season(s)] NFL kickoff play-by-play data under Dynamic Kickoff rules; adjust on-field for wind, hang time, and kicker feel.`
- **Coach's Sideline Notes Box:** `Notes:` followed by two blank ruled lines across the width of the page for pregame weather checks and kicker warmup notes.

---

## Printable Handout Wireframe (Reading Order)

```text
================================================================================
[KICKING TEAM] vs. [OPPONENT] — KICKOFF SCOUTING SHEET
Week [X] · [Date] · [Stadium] ([Outdoor/Dome])        Dynamic Kickoff · [Date]
================================================================================

+------------------------------------------------------------------------------+
| BEST TARGET: Aim for the [Recommended Spot]                 [ CLOSE CALL ]   |
| Best expected field-position edge against [Opponent]'s return unit.          |
|                                                                              |
| Expected Edge: +[X] pts / game vs. [Baseline Spot] (~[X] kickoffs / game)    |
| Likely Range:  [Low] to [High] pts / game                                    |
| Close Call:    Nearly even with [Runner-Up Spot] ([X] pts / game apart)—     |
|                let wind, hang time, or kicker comfort break the tie.         |
+------------------------------------------------------------------------------+

LANDING SPOT BREAKDOWN (Left)            | MATCHUP SNAPSHOT (Right)
-----------------------------------------+--------------------------------------
[ Field Diagram: EZ | Deep | Mid | Pen ] | OPPONENT RETURN UNIT ([Opponent])
Shaded zones show where the kick lands   | Returner: [Name] ([X] avg, [X] 40+)
and which target gives the best edge.    | Returns [X]% of LZ kicks
                                         | Avg. start: Own [X]-yd line
Target      Start   Edge     Range       |
---------------------------------------  | OUR KICKOFF UNIT ([Kicking Team])
1. [Spot]   Own[X]  +[X]     [L] to [H]  | Kicker: [Name] ([X]% LZ rate)
2. [Spot]   Own[X]  [+/-X]   [L] to [H]  | Coverage: [X] yds / return (#[X])
3. [Spot]   Own[X]  [+/-X]   [L] to [H]  |
                                         | COACHING KEYS
Avoid Short Kick (<20) & Out of Bounds—  | - Primary plan: [1-line cue]
both hand [Opponent] penalty position.   | - Watch for: [1-line cue]
                                         | - Fallback: [1-line cue]
-----------------------------------------+--------------------------------------

SIDELINE ADJUSTMENTS
+------------------------+------------------------+----------------------------+
| PROTECTING A LATE LEAD | INTO WIND / COLD       | TRAILING LATE / NEED STOP  |
| Shift: [Target]        | Shift: [Target]        | Shift: [Target]            |
| Cut explosive-return   | Leave margin past the  | Aim for highest chance to  |
| risk over avg. yards.  | 20 to avoid penalties. | pin [Opponent] inside 25.  |
+------------------------+------------------------+----------------------------+

EP Key: Expected Points estimates net points the receiving team is projected to
score next from a yard line—lower opponent EP means a better kickoff for us.
Data: [Season(s)] NFL kickoffs (Dynamic Kickoff rules). Adjust for wind & feel.

COACH'S SIDELINE NOTES:
________________________________________________________________________________
________________________________________________________________________________
```
