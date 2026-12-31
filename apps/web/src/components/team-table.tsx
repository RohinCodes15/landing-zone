"use client";

import Link from "next/link";
import { useState } from "react";
import { YardStrip } from "@/components/yard-strip";
import { signed } from "@/lib/format";
import { ratingReach } from "@/lib/team-ratings";
import type { TeamRating } from "@/lib/team-ratings";
import { teamPath } from "@/lib/teams";

const COLUMNS = [
  { key: "name", label: "Team", firstSort: "ascending" },
  { key: "returnStrength", label: "Return strength", firstSort: "descending" },
  { key: "coverage", label: "Coverage", firstSort: "descending" },
] as const;

type SortKey = (typeof COLUMNS)[number]["key"];
type Direction = "ascending" | "descending";

function sortTeams(teams: readonly TeamRating[], key: SortKey, direction: Direction) {
  const sign = direction === "ascending" ? 1 : -1;
  return teams.toSorted((a, b) => {
    const [x, y] = [a[key], b[key]];
    return sign * (x < y ? -1 : x > y ? 1 : 0);
  });
}

function RatingCell({ value, reach }: { value: number; reach: number }) {
  return (
    <td className="py-2 pl-4 sm:pl-8">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
        <span className="w-10 shrink-0 text-right tabular-nums">{signed(value)}</span>
        <YardStrip value={value} reach={reach} />
      </div>
    </td>
  );
}

export function TeamTable({ teams }: { teams: readonly TeamRating[] }) {
  const [sort, setSort] = useState<{ key: SortKey; direction: Direction }>({
    key: "returnStrength",
    direction: "descending",
  });
  const reach = ratingReach(teams);

  const sortBy = ({ key, firstSort }: (typeof COLUMNS)[number]) => {
    const flipped = sort.direction === "ascending" ? "descending" : "ascending";
    setSort({ key, direction: key === sort.key ? flipped : firstSort });
  };

  return (
    <table className="mt-8 w-full table-fixed border-separate border-spacing-0 text-left">
      <caption className="pb-4 text-left text-sm">
        The center line is an average team. Each hash mark is one yard per return.
      </caption>
      <thead className="sticky top-0 z-10 bg-background">
        <tr className="align-bottom">
          {COLUMNS.map((column) => {
            const active = column.key === sort.key;
            return (
              <th
                key={column.key}
                scope="col"
                aria-sort={active ? sort.direction : undefined}
                className="border-b border-current/40 not-first:pl-4 sm:not-first:pl-8"
              >
                <button
                  type="button"
                  onClick={() => sortBy(column)}
                  className="w-full cursor-pointer py-2 text-left text-sm font-semibold hover:underline sm:text-base"
                >
                  {column.label}{" "}
                  <span aria-hidden="true" className={active ? "" : "opacity-50"}>
                    {active ? (sort.direction === "ascending" ? "▲" : "▼") : "↕"}
                  </span>
                </button>
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {sortTeams(teams, sort.key, sort.direction).map((team) => (
          <tr key={team.code} className="*:border-b *:border-current/15">
            <th scope="row" className="py-2 font-normal">
              <Link href={teamPath(team.code)} className="underline decoration-current/40 hover:decoration-current">
                {team.name}
              </Link>
            </th>
            <RatingCell value={team.returnStrength} reach={reach} />
            <RatingCell value={team.coverage} reach={reach} />
          </tr>
        ))}
      </tbody>
    </table>
  );
}
