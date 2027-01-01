import Link from "next/link";

/** Says what the matchup numbers are, so they are not read as head-to-head results. */
export function ModelNote() {
  return (
    <p className="text-sm">
      These are model estimates that pool each team’s 2026 kickoffs, not head-to-head results. In
      testing, adjusting for teams did not beat league averages.{" "}
      <Link href="/method#testing" className="underline">See how we tested it</Link>.
    </p>
  );
}
