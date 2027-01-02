import type { Metadata } from "next";
import { Column, Page } from "@/components/page";
import { BootstrapStage, ValidationStage } from "@/components/scene-stages";
import { BOOTSTRAP } from "@/lib/bootstrap";
import { count } from "@/lib/format";
import validation from "../../../../../data/app/validation.json";

export const metadata: Metadata = { title: "Method" };

const { train, test, team_model: teamModel, league_average: leagueAverage } = validation;
const difference = validation.team_model_minus_league_average;
const range = validation.paired_game_bootstrap.model_minus_baseline_80_range;

const holdout = test.seasons_and_weeks[0];
const holdoutWeeks = `weeks ${holdout.weeks[0]} to ${holdout.weeks.at(-1)} of ${holdout.season}`;

const pointsFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
  signDisplay: "negative",
});
const points = (value: number) => pointsFormat.format(value);
const signedPoints = (value: number) => (value > 0 ? "+" : "") + points(value);

const ERRORS = [
  { label: "Average miss", key: "mae_ep" },
  { label: "Typical miss, counting big misses more", key: "rmse_ep" },
] as const;

const PAIRS = ERRORS.map(({ label, key }) => ({
  label,
  teamModel: teamModel[key],
  leagueAverage: leagueAverage[key],
}));

const teamModelWins = ERRORS.every(({ key }) => range[key][1] < 0);

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-14 max-w-2xl space-y-4 text-lg">
      <h2 className="text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

/** Adapted from docs/submission/method.md. Claims that no published file supports are left out. */
export default function MethodPage() {
  return (
    <Page>
      <Column className="pt-10">
      <h1 className="text-3xl font-bold sm:text-4xl">Method</h1>

      <Section title="Data">
        <p>
          We use public nflverse play-by-play records from the 2024, 2025, and 2026 NFL seasons. We
          want to judge normal kickoff placement, so declared onside kicks are left out.
        </p>
        <p>
          Kickoff rules changed along the way. A standard end-zone touchback started the drive at the
          30-yard line in 2024 and at the 35 in 2025 and 2026. In 2026, a touchback on a kick from the
          50 starts at the 20. The matchup recommendations use 2026 kickoffs only.
        </p>
      </Section>

      <Section title="How we value a landing spot">
        <p>
          Each kickoff goes into one of five landing spots: End Zone, Deep Landing Zone, Mid Landing
          Zone, Short Kick (Penalty), or Out of Bounds. Return yards alone hide the cost of a
          touchback, so we look at where the receiving team starts its drive and how many expected
          points that start is worth.
        </p>
        <p>
          Lower opponent expected points are better for the kicking team. For a matchup, we show the
          edge in points per game compared with a touchback to the 35-yard line.
        </p>
      </Section>

      <Section title="How we work out a range">
        <p>
          An average from one set of games could have come out a little higher or lower. To see how much,
          we draw a new set of games at random from the real ones, work out the average again, and repeat
          that {count(BOOTSTRAP.replicates)} times. The 80% range is where the middle 80% of those averages
          fall.
        </p>
      </Section>
      <div className="mt-6">
        <BootstrapStage />
      </div>
      <p className="mt-4 max-w-2xl text-mist">
        Each dot is one real redraw of the {BOOTSTRAP.season} games, placed at its average for the Deep
        Landing Zone. {count(BOOTSTRAP.draws.length)} of the {count(BOOTSTRAP.replicates)} are shown. The
        average is {points(BOOTSTRAP.average)} expected points, and the shaded range runs
        from {points(BOOTSTRAP.low)} to {points(BOOTSTRAP.high)}.
      </p>

      <Section title="How we adjust for each team">
        <p>
          A kick into the landing zone looks very different against a dangerous returner than against
          an average one. The model separates the value of each landing spot, the kicking team’s
          coverage, and the receiving team’s returns.
        </p>
        <p>
          One team’s numbers can be noisy, so we pull each estimate toward the league average. That way
          one fluke return does not decide a recommendation. We mark a matchup as a close call, and
          name the next best spot, when another target comes out ahead in at least 10% of our simulations.
        </p>
      </Section>

      <Section id="testing" title="How we test it">
        <p>
          We trained the model on {count(train.scored_kickoffs)} kickoffs from{" "}
          {count(train.scored_games)} games. We then asked it to predict drive starts on{" "}
          {count(test.scored_kickoffs)} later kickoffs from {count(test.scored_games)} games it had
          never seen, in {holdoutWeeks}. For comparison, we made the same predictions from league
          averages alone.
        </p>
        <p className="font-semibold">
          {teamModelWins
            ? "The team model predicted better than league averages."
            : "The team model did not predict better than league averages."}
        </p>
      </Section>
      <div className="mt-6">
        <ValidationStage pairs={PAIRS} />
      </div>
      <div className="mt-6 max-w-2xl space-y-4 text-lg">
        <table className="w-full text-left text-base">
          <caption className="pb-2 text-left">
            Prediction error in expected points per kick. Lower is better.
          </caption>
          <thead>
            <tr className="border-b border-current/40 align-bottom">
              <th scope="col" className="py-2 pr-3">Measure</th>
              <th scope="col" className="py-2 pr-3 text-right">Team model</th>
              <th scope="col" className="py-2 pr-3 text-right">League average</th>
              <th scope="col" className="py-2 text-right">Difference (80% range)</th>
            </tr>
          </thead>
          <tbody>
            {ERRORS.map(({ label, key }) => (
              <tr key={key} className="border-b border-current/15 align-top tabular-nums">
                <th scope="row" className="py-2 pr-3 font-normal">{label}</th>
                <td className="py-2 pr-3 text-right">{points(teamModel[key])}</td>
                <td className="py-2 pr-3 text-right">{points(leagueAverage[key])}</td>
                <td className="py-2 text-right">
                  {signedPoints(difference[key])}{" "}
                  <span className="block">
                    ({signedPoints(range[key][0])} to {signedPoints(range[key][1])})
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          This test covers the spot each kick reached. It cannot show what would have happened at
          another spot, so it does not confirm the matchup recommendations or their likely ranges.
        </p>
      </div>

      <Section title="Limits">
        <p>
          Play-by-play data does not record hang time, spin, or exact sideline position. Two kicks in
          the same landing spot can behave very differently.
        </p>
        <p>
          Teams do not pick landing spots at random. Weather, score, and the returner all influence
          where they aim. Rare results, such as short kicks and kicks out of bounds, rest on fewer
          plays. Average drive value also ignores end-of-half clock strategy.
        </p>
      </Section>

      <Section title="Credits">
        <p>
          Play-by-play and expected points data come from the open-source nflverse project (nflfastR
          and nflreadpy). Rule details come from NFL Football Operations rulebooks and NFL.com
          announcements. Built for the AQX Sports Analytics Data Bowl 5.
        </p>
      </Section>
      </Column>
    </Page>
  );
}
