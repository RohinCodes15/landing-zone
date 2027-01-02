"""Run from the repo root with uv run --project pipeline python pipeline/export_app.py.

build_depth_curve.py owns depth_curve.json, bootstrap.json and landings.json.
"""

from collections import Counter, defaultdict
import json
from math import isfinite, sqrt
from pathlib import Path
from random import Random
import re
from statistics import mean, quantiles

import polars as pl

from build_depth_curve import landing_spot
from returner_adjustment import returner_adjustments, returner_inputs

SOURCE = Path("data/processed/kickoffs.parquet")
APP = Path("data/app")
LEGAL_SPOTS = ("end_zone", "deep", "middle")
RIDGE = 25
SEED = 42
STANDARD_KICK = re.compile(r"\bkicks -?\d+ yards from [A-Z]+ 35 to ")


def eligible_kicks(rows):
    return [
        row for row in rows
        if STANDARD_KICK.search(row["desc"])
        and row["spot"] in LEGAL_SPOTS
        and row["first_scrimmage_ep"] is not None
        and isfinite(row["first_scrimmage_ep"])
    ]


def fit(rows, keys, target, weights=None):
    groups = [defaultdict(list) for _ in range(3)]
    residuals = [row[target] for row in rows]
    for index, row in enumerate(rows):
        weight = 1 if weights is None else weights[row["game_id"]]
        if weight:
            for group, key in zip(groups, keys(row), strict=True):
                group[key].append((index, weight))

    fit_values = tuple(dict.fromkeys(group, 0.0) for group in groups)
    updates = [
        (values, key, members, penalty, sum(weight for _, weight in members) + penalty)
        for group, values, penalty in zip(groups, fit_values, (0, RIDGE, RIDGE), strict=True)
        for key, members in group.items()
    ]
    for _ in range(400):
        largest_change = 0.0
        for values, key, members, penalty, denominator in updates:
            delta = (sum(residuals[i] * w for i, w in members) - penalty * values[key]) / denominator
            values[key] += delta
            for index, _ in members:
                residuals[index] -= delta
            largest_change = max(largest_change, abs(delta))
        if largest_change < 1e-8:
            return fit_values
    raise RuntimeError("Team effects did not converge")


def ep_keys(row):
    season, spot = row["season"], row["spot"]
    return (season, spot), (spot, row["kicking_team"]), (spot, row["receiving_team"])


def start_ep(model, season, spot, kicking, receiving):
    intercept, coverage, returns = model
    return intercept[season, spot] + coverage.get((spot, kicking), 0) + returns.get((spot, receiving), 0)


def interval(values):
    low, *_, high = quantiles(values, n=10, method="inclusive")
    return [round(low, 6), round(high, 6)]


def team_ratings(full, teams):
    columns = [
        "game_id", "play_id", "play_type", "desc", "yardline_100",
        "kickoff_returner_player_id", "kickoff_fair_catch", "kickoff_out_of_bounds",
    ]
    raw = pl.concat([
        pl.read_parquet(f"data/raw/pbp_{season}.parquet", columns=columns)
        for season in sorted(full["season"].unique())
    ]).filter(pl.col("play_type") == "kickoff").with_columns(pl.col("play_id").cast(pl.Int64))
    joined = full.join(raw, on=["game_id", "play_id"], how="left", validate="1:1")
    assert joined["desc"].equals(joined["desc_right"])
    returns = joined.filter(
        pl.col("kickoff_returner_player_id").is_not_null()
        & ~pl.col("touchback")
        & ~pl.col("kickoff_fair_catch").eq(1).fill_null(False)
        & ~pl.col("kickoff_out_of_bounds").eq(1).fill_null(False)
    ).with_columns((100 - pl.col("yardline_100") - pl.col("kick_distance")).alias("landing_yard")).to_dicts()

    def return_keys(row):
        yard = row["landing_yard"]
        assert isfinite(yard) and isfinite(row["return_yards"])
        bucket = sum(yard > boundary for boundary in (0, 10, 20))
        return (row["season"], bucket), row["receiving_team"], row["kicking_team"]

    _, returning, coverage = fit(returns, return_keys, "return_yards")
    return_n = Counter(row["receiving_team"] for row in returns)
    coverage_n = Counter(row["kicking_team"] for row in returns)
    return [{
        "team": team,
        "return_strength": round(returning[team], 6),
        "coverage_strength": round(-coverage[team], 6),
        "return_n": return_n[team],
        "coverage_n": coverage_n[team],
    } for team in teams]


def touchback_eps(rows, year):
    yardline = 70 if year == 2024 else 65
    return [
        row for row in rows if row["season"] == year and row["spot"] == "end_zone"
        and row["touchback"] and row["first_scrimmage_yardline_100"] == yardline
    ]


def matchups(rows, eligible, teams, year, leaders, samples):
    pairs = [(k, r) for k in teams for r in teams if k != r]
    game_teams = defaultdict(set)
    game_kicks = defaultdict(Counter)
    for row in rows:
        game = row["game_id"]
        game_teams[game].update((row["kicking_team"], row["receiving_team"]))
        if STANDARD_KICK.search(row["desc"]):
            game_kicks[game][row["kicking_team"]] += 1

    games = sorted(game_teams)
    touchbacks = touchback_eps(eligible, year)

    def gains(weights):
        model = fit(eligible, ep_keys, "first_scrimmage_ep", weights)
        returner_ep = returner_adjustments(samples, RIDGE, weights)
        game_counts, kick_counts = Counter(), Counter()
        for game, weight in weights.items():
            for team in game_teams[game]:
                game_counts[team] += weight
                kick_counts[team] += game_kicks[game][team] * weight
        rates = {team: kick_counts[team] / game_counts[team] for team in teams}
        baseline = sum(row["first_scrimmage_ep"] * weights[row["game_id"]] for row in touchbacks) / sum(
            weights[row["game_id"]] for row in touchbacks
        )
        return [
            tuple(
                (baseline - start_ep(model, year, spot, k, r) - returner_ep.get((r, spot), 0)) * rates[k]
                for spot in LEGAL_SPOTS
            )
            for k, r in pairs
        ]

    point = gains(Counter(dict.fromkeys(games, 1)))
    selected = [max(range(len(LEGAL_SPOTS)), key=gain.__getitem__) for gain in point]
    draws = [[] for _ in pairs]
    reversals = Counter()
    rng = Random(SEED)
    replicates = 1000
    for _ in range(replicates):
        for i, (best, gain) in enumerate(zip(selected, gains(Counter(rng.choices(games, k=len(games)))), strict=True)):
            draws[i].append(gain[best])
            reversals[i] += max(gain) > gain[best]

    return [{
        "kicking_team": k,
        "opponent": r,
        "opponent_returner_id": leaders[r]["returner_id"] if r in leaders else None,
        "best_landing_spot": LEGAL_SPOTS[selected[i]],
        "points_per_game_gained": round(point[i][selected[i]], 6),
        "range_80": interval(draws[i]),
        "close_call": reversals[i] >= replicates / 10,
    } for i, (k, r) in enumerate(pairs)]


def validation(rows, eligible):
    def partition(row):
        return "test" if row["season"] == 2026 and row["week"] >= 13 else "train"

    partitions = {
        name: [row for row in eligible if row["season"] in (2025, 2026) and partition(row) == name]
        for name in ("train", "test")
    }
    train, test = partitions["train"], partitions["test"]
    assert max((row["season"], row["week"]) for row in train) == (2026, 12)
    assert min(row["week"] for row in test) == 13
    assert {row["game_id"] for row in train}.isdisjoint(row["game_id"] for row in test)
    model = fit(train, ep_keys, "first_scrimmage_ep")
    baseline = defaultdict(list)
    for row in train:
        baseline[row["season"], row["spot"]].append(row["first_scrimmage_ep"])
    baseline = {key: mean(values) for key, values in baseline.items()}

    games = defaultdict(list)
    for row in test:
        season, spot = row["season"], row["spot"]
        ep = row["first_scrimmage_ep"]
        predicted = start_ep(model, season, spot, row["kicking_team"], row["receiving_team"])
        games[row["game_id"]].append((predicted - ep, baseline[season, spot] - ep))

    def scores(blocks):
        return [{
            "mae_ep": mean(map(abs, errors)),
            "rmse_ep": sqrt(mean(error * error for error in errors)),
            "bias_ep": mean(errors),
        } for errors in zip(*(pair for block in blocks for pair in block), strict=True)]

    game_blocks = list(games.values())
    model_scores, league_scores = scores(game_blocks)
    draws = defaultdict(list)
    rng = Random(SEED)
    for _ in range(2000):
        model_draw, league_draw = scores(rng.choices(game_blocks, k=len(game_blocks)))
        for metric in ("mae_ep", "rmse_ep"):
            draws[metric].append(model_draw[metric] - league_draw[metric])

    result = {
        "source": str(SOURCE),
        "target": "first_scrimmage_ep",
        "model": "Crossed kicking and receiving team effects by landing spot, with season-by-spot intercepts",
        "team_effect_ridge_penalty": RIDGE,
        "baseline": "Training league mean first-scrimmage EP by season and landing spot",
    }
    for name, scored in partitions.items():
        candidates = [row for row in rows if row["season"] in (2025, 2026) and partition(row) == name]
        exclusions = Counter()
        for row in candidates:
            if not STANDARD_KICK.search(row["desc"]):
                exclusions["nonstandard_or_unparsed_kick_origin"] += 1
            elif row["spot"] not in LEGAL_SPOTS:
                exclusions["penalty_or_unknown_landing_spot"] += 1
            elif row["first_scrimmage_ep"] is None or not isfinite(row["first_scrimmage_ep"]):
                exclusions["missing_first_scrimmage_ep"] += 1
        assert len(candidates) == len(scored) + sum(exclusions.values())
        result[name] = {
            "seasons_and_weeks": [
                {"season": year, "weeks": sorted({r["week"] for r in candidates if r["season"] == year})}
                for year in sorted({r["season"] for r in candidates})
            ],
            "candidate_kickoffs": len(candidates),
            "scored_kickoffs": len(scored),
            "scored_games": len({row["game_id"] for row in scored}),
            "landing_spot_counts": dict(sorted(Counter(row["spot"] for row in scored).items())),
            "exclusions": dict(sorted(exclusions.items())),
        }

    def rounded(values):
        return {key: round(value, 6) for key, value in values.items()}

    result.update(
        team_model=rounded(model_scores),
        league_average=rounded(league_scores),
        team_model_minus_league_average=rounded({
            key: model_scores[key] - league_scores[key] for key in league_scores
        }),
        paired_game_bootstrap={
            "replicates": 2000, "seed": SEED,
            "model_minus_baseline_80_range": {key: interval(values) for key, values in draws.items()},
        },
    )
    return result


def summary(eligible, rows):
    model = fit(eligible, ep_keys, "first_scrimmage_ep")
    by_team_season = defaultdict(list)
    for row in eligible:
        year, kicking, receiving = row["season"], row["kicking_team"], row["receiving_team"]
        potential = {spot: start_ep(model, year, spot, kicking, receiving) for spot in LEGAL_SPOTS}
        by_team_season[year, kicking].append(potential[row["spot"]] - min(potential.values()))

    eras = []
    for years, touchback_yardline in [((2024,), 30), ((2025, 2026), 35)]:
        era_kicks = [row for row in eligible if row["season"] in years]
        era_touchbacks = [row for year in years for row in touchback_eps(era_kicks, year)]
        touchback_ep = mean(row["first_scrimmage_ep"] for row in era_touchbacks)
        eras.append({
            "seasons": list(years),
            "standard_end_zone_touchback_yardline": touchback_yardline,
            "scored_kickoffs": len(era_kicks),
            "observed_touchback_rate": round(mean(row["touchback"] for row in era_kicks), 6),
            "standard_end_zone_touchbacks": len(era_touchbacks),
            "touchback_start_ep": round(touchback_ep, 6),
            "landing_spots": [
                {
                    "landing_spot": spot,
                    "n": len(values),
                    "avg_opponent_start_ep": round(mean(values), 6),
                    "ep_saved_vs_touchback": round(touchback_ep - mean(values), 6),
                }
                for spot in LEGAL_SPOTS
                if (values := [row["first_scrimmage_ep"] for row in era_kicks if row["spot"] == spot])
            ],
        })
    return {
        "source": str(SOURCE),
        "season_last_week_in_data": {
            str(year): max(row["week"] for row in rows if row["season"] == year)
            for year in sorted({row["season"] for row in rows})
        },
        "points_left_on_table_definition": (
            "Sum over each team's scored kicks of predicted opponent start EP at the observed spot "
            "minus the lowest predicted EP among legal targets for that season and opponent. "
            "These are in-sample model estimates at observed kickoff volume, using only kicks "
            "from the 35 with a legal classified landing spot and recorded first-scrimmage EP."
        ),
        "team_seasons": [
            {
                "season": year, "team": team, "scored_kickoffs": len(edges),
                "points_left_on_table": round(sum(edges), 6),
            }
            for (year, team), edges in sorted(by_team_season.items())
        ],
        "rule_comparison": {
            "definition": (
                "Observed EP at each legal target compared with observed standard end-zone touchback EP "
                "in the same era. Rates and means are among scored kicks. Era differences also reflect "
                "changes in teams, opponents, and strategy."
            ),
            "eras": eras,
        },
    }


def validation_report(result):
    train, test = result["train"], result["test"]
    last_week = max(test["seasons_and_weeks"][0]["weeks"])
    lines = [
        "# Kickoff model validation",
        "",
        f"The holdout scored {test['scored_kickoffs']:,} kickoffs across {test['scored_games']} games.",
        "",
        "| Partition | Weeks | Candidate kicks | Scored kicks | Scored games |",
        "| --- | --- | ---: | ---: | ---: |",
        f"| Train | All available 2025 and 2026 weeks 1–12 | {train['candidate_kickoffs']:,} | {train['scored_kickoffs']:,} | {train['scored_games']:,} |",
        f"| Test | 2026 weeks 13–{last_week} | {test['candidate_kickoffs']:,} | {test['scored_kickoffs']:,} | {test['scored_games']:,} |",
        "",
        "Eligible kicks started at the kicking team's 35, landed in the end zone, deep, or middle, "
        "and had recorded first-scrimmage EP. Return touchdowns and lost fumbles can lack that outcome.",
        "",
        "The model predicts receiving-team start EP at the observed spot. It fits season-by-spot "
        "intercepts and crossed team effects by spot with a ridge penalty of 25. The baseline uses "
        "the league mean by season and spot. Both use training data only.",
        "",
        "| Metric (EP per kick) | Team model | League average | Difference (team − league) | 80% range for difference |",
        "| --- | ---: | ---: | ---: | ---: |",
    ]
    ranges = result["paired_game_bootstrap"]["model_minus_baseline_80_range"]
    for key, label in (("mae_ep", "MAE"), ("rmse_ep", "RMSE"), ("bias_ep", "Mean prediction error")):
        bounds = ranges.get(key)
        text_range = f"[{bounds[0]:+.6f}, {bounds[1]:+.6f}] " if bounds else ""
        lines.append(
            f"| {label} | {result['team_model'][key]:.6f} | {result['league_average'][key]:.6f} | "
            f"{result['team_model_minus_league_average'][key]:+.6f} | {text_range}|"
        )
    lines.extend([
        "",
        "Ranges use the 10th and 90th percentiles of 2,000 paired whole-game resamples with fixed "
        "fits. Negative MAE and RMSE differences favor the team model. Mean prediction error is "
        "predicted EP minus observed EP.",
        "",
        "Each kickoff has one observed spot. This holdout measures predictive accuracy at that spot. "
        "Alternate spots and matchup recommendation ranges cannot be validated from these outcomes.",
        "",
        "[Machine-readable results](../../data/app/validation.json)",
        "",
        "## Top-returner adjustment in app exports",
        "",
        "Matchups and opponent-specific situation estimates use rank-one returners from "
        "[returners.parquet](../../data/processed/returners.parquet) for the latest season. "
        "Within each receiving team and landing spot, the adjustment compares drive-start EP "
        "after the top player's returns with EP after other players' returns. It shrinks the "
        "difference with a 25-kick penalty based on the effective sample of the two groups, "
        "then weights it by the share of eligible kicks historically returned by other players. "
        "Touchbacks and other nonreturns dilute the adjustment. Missing comparisons use zero.",
        "",
        "Matchups recompute this adjustment in each whole-game bootstrap draw, with top-returner "
        "identities held fixed. Situation rows retain the league average and add opponent-specific "
        "EP and target rankings. Both estimates exclude plays without recorded drive-start EP. "
        "The adjustment is observational and can reflect differences in the kicks each player faced.",
        "",
        "The holdout above evaluates the team-only model. The latest-season top-returner "
        "rankings use games after the training cutoff, so they were excluded from holdout scoring.",
    ])
    return "\n".join(lines) + "\n"


def situation_key(row):
    margin = -row["score_differential"]
    if margin < -7:
        score = "trailing_8_plus"
    elif margin < 0:
        score = "trailing_1_to_7"
    elif margin == 0:
        score = "tied"
    elif margin <= 7:
        score = "leading_1_to_7"
    else:
        score = "leading_8_plus"

    wind = row["wind"]
    if row["roof"] in ("dome", "closed"):
        weather = "dome"
    elif row["roof"] not in ("open", "outdoors") or wind is None:
        weather = "wind_unknown"
    elif wind < 15:
        weather = "wind_under_15_mph"
    else:
        weather = "wind_15_plus_mph"
    return score, row["qtr"], weather


def situations(eligible, year, leaders, adjustments):
    # The 35-yard standard touchback rule starts in 2025.
    rows = [row for row in eligible if row["season"] >= 2025]
    model = fit(rows, ep_keys, "first_scrimmage_ep")
    league_ep = model[0]
    residuals_by_situation = defaultdict(lambda: defaultdict(list))
    for row in rows:
        season, spot = row["season"], row["spot"]
        predicted = start_ep(model, season, spot, row["kicking_team"], row["receiving_team"])
        residuals_by_situation[situation_key(row)][spot].append(row["first_scrimmage_ep"] - predicted)

    results = []
    for (score, quarter, weather), residuals in sorted(residuals_by_situation.items()):
        predictions = {}
        candidates = []
        for spot in LEGAL_SPOTS:
            errors = residuals.get(spot, ())
            prediction = league_ep[year, spot] + sum(errors) / (len(errors) + RIDGE)
            predictions[spot] = prediction
            candidates.append({
                "landing_spot": spot,
                "n": len(errors),
                "estimated_opponent_start_ep": round(prediction, 6),
            })
        best = min(predictions, key=predictions.__getitem__)
        opponents = {}
        for team, leader in sorted(leaders.items()):
            adjusted = {
                spot: ep + adjustments.get((team, spot), 0)
                for spot, ep in predictions.items()
            }
            opponents[team] = {
                "returner_id": leader["returner_id"],
                "best_landing_spot": min(adjusted, key=adjusted.__getitem__),
                "estimated_opponent_start_ep": {
                    spot: round(ep, 6) for spot, ep in adjusted.items()
                },
            }
        results.append({
            "score_difference": score,
            "quarter": quarter,
            "weather": weather,
            "best_landing_spot": best,
            "low_sample": any(candidate["n"] < 20 for candidate in candidates),
            "landing_spots": candidates,
            "opponents": opponents,
        })

    assert sum(candidate["n"] for row in results for candidate in row["landing_spots"]) == len(rows)
    return {
        "source": str(SOURCE),
        "training_seasons": sorted({row["season"] for row in rows}),
        "prediction_season": year,
        "method": (
            "Score difference is kicking-team score minus receiving-team score. "
            "Dome includes closed roofs. Open roofs use outdoor wind bins. Missing "
            "wind outdoors stays separate. Quarter 5 is overtime. Only observed situations are shown. "
            "For standard 35-yard kickoffs with recorded first-scrimmage EP, adjust for season, "
            "landing spot, kicking team, and receiving team. Add each situation's mean residual "
            "for that spot to the prediction-season league estimate, shrinking the adjustment "
            "toward zero with 25 league-average kicks. The lowest predicted opponent EP wins. "
            "Opponent entries add the latest-season top-returner adjustment to each spot. "
            "Low sample means at least one candidate spot has fewer than 20 observations. "
            "These estimates describe observed kickoffs and do not identify causal effects."
        ),
        "situations": results,
    }


def main():
    full = pl.read_parquet(SOURCE).sort(["season", "week", "game_id", "play_id"])
    rows = full.to_dicts()
    for row in rows:
        row["spot"] = landing_spot(row["desc"])
    eligible = eligible_kicks(rows)
    teams = sorted({row[key] for row in rows for key in ("kicking_team", "receiving_team")})
    year = max(row["season"] for row in rows)
    latest_eligible = [row for row in eligible if row["season"] == year]
    leaders, samples = returner_inputs(latest_eligible, year)
    validation_data = validation(rows, eligible)
    exports = {
        "teams": team_ratings(full, teams),
        "matchups": matchups(
            [row for row in rows if row["season"] == year],
            latest_eligible, teams, year, leaders, samples,
        ),
        "validation": validation_data,
        "summary": summary(eligible, rows),
        "situations": situations(eligible, year, leaders, returner_adjustments(samples, RIDGE)),
    }
    assert len(exports["matchups"]) == len(teams) * (len(teams) - 1)
    assert len(exports["summary"]["team_seasons"]) == len(teams) * len({row["season"] for row in rows})
    payloads = {name: json.dumps(value, indent=2, allow_nan=False) + "\n" for name, value in exports.items()}
    for name, body in payloads.items():
        path = APP / f"{name}.json"
        path.write_text(body, encoding="utf-8")
        print(f"Wrote {path}", flush=True)
    Path("docs/model/validation.md").write_text(validation_report(validation_data), encoding="utf-8")


if __name__ == "__main__":
    main()
