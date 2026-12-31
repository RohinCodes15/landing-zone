"use client";

import { useState } from "react";
import type { TeamRating } from "@/lib/team-ratings";

const COLUMNS = [
  { key: "name", label: "Team", firstSort: "ascending" },
  { key: "returnStrength", label: "Return strength", firstSort: "descending" },
  { key: "coverage", label: "Coverage", firstSort: "descending" },
] as const;

type SortKey = (typeof COLUMNS)[number]["key"];
type Direction = "ascending" | "descending";

const yards = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

function sortTeams(teams: readonly TeamRating[], key: SortKey, direction: Direction) {
  const sign = direction === "ascending" ? 1 : -1;
  return teams.toSorted((a, b) => {
    const [x, y] = [a[key], b[key]];
    return sign * (x < y ? -1 : x > y ? 1 : 0);
  });
}

/** A strip of field: the center line is league average, with a hash mark every yard. */
function YardStrip({ value, reach }: { value: number; reach: number }) {
  const hashes = Array.from({ length: reach * 2 + 1 }, (_, index) => index - reach);
  return (
    <svg
      viewBox={`${-reach} 0 ${reach * 2} 20`}
      preserveAspectRatio="none"
      aria-hidden="true"
      className="h-5 w-full overflow-visible"
    >
      {hashes.map((yard) => (
        <path
          key={yard}
          d={`M${yard} 0V3M${yard} 17V20`}
          vectorEffect="non-scaling-stroke"
          className="stroke-current/40"
        />
      ))}
      <rect
        x={Math.min(value, 0)}
        y={5}
        width={Math.abs(value)}
        height={10}
        className={value > 0 ? "fill-emerald-600" : "fill-current/50"}
      />
      <path d="M0 0V20" vectorEffect="non-scaling-stroke" strokeWidth={2} className="stroke-current" />
    </svg>
  );
}

function RatingCell({ value, reach }: { value: number; reach: number }) {
  return (
    <td className="py-2 pl-4 sm:pl-8">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
        <span className="w-10 shrink-0 text-right tabular-nums">{yards.format(value)}</span>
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
  const reach = Math.ceil(
    Math.max(...teams.flatMap((team) => [Math.abs(team.returnStrength), Math.abs(team.coverage)])),
  );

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
            <th scope="row" className="py-2 font-normal">{team.name}</th>
            <RatingCell value={team.returnStrength} reach={reach} />
            <RatingCell value={team.coverage} reach={reach} />
          </tr>
        ))}
      </tbody>
    </table>
  );
}
