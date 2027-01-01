/** Codes match kicking_team and receiving_team in contracts/kickoffs.md. */
export const TEAMS = [
  { code: "ARI", name: "Arizona Cardinals", color: "#97233f" },
  { code: "ATL", name: "Atlanta Falcons", color: "#a71930" },
  { code: "BAL", name: "Baltimore Ravens", color: "#241773" },
  { code: "BUF", name: "Buffalo Bills", color: "#00338d" },
  { code: "CAR", name: "Carolina Panthers", color: "#0085ca" },
  { code: "CHI", name: "Chicago Bears", color: "#c83803" },
  { code: "CIN", name: "Cincinnati Bengals", color: "#fb4f14" },
  { code: "CLE", name: "Cleveland Browns", color: "#ff3c00" },
  { code: "DAL", name: "Dallas Cowboys", color: "#003594" },
  { code: "DEN", name: "Denver Broncos", color: "#fb4f14" },
  { code: "DET", name: "Detroit Lions", color: "#0076b6" },
  { code: "GB", name: "Green Bay Packers", color: "#203731" },
  { code: "HOU", name: "Houston Texans", color: "#a71930" },
  { code: "IND", name: "Indianapolis Colts", color: "#002c5f" },
  { code: "JAX", name: "Jacksonville Jaguars", color: "#006778" },
  { code: "KC", name: "Kansas City Chiefs", color: "#e31837" },
  { code: "LV", name: "Las Vegas Raiders", color: "#a5acaf" },
  { code: "LAC", name: "Los Angeles Chargers", color: "#0080c6" },
  { code: "LA", name: "Los Angeles Rams", color: "#ffd100" },
  { code: "MIA", name: "Miami Dolphins", color: "#008e97" },
  { code: "MIN", name: "Minnesota Vikings", color: "#4f2683" },
  { code: "NE", name: "New England Patriots", color: "#c60c30" },
  { code: "NO", name: "New Orleans Saints", color: "#d3bc8d" },
  { code: "NYG", name: "New York Giants", color: "#0b2265" },
  { code: "NYJ", name: "New York Jets", color: "#125740" },
  { code: "PHI", name: "Philadelphia Eagles", color: "#004c54" },
  { code: "PIT", name: "Pittsburgh Steelers", color: "#ffb612" },
  { code: "SF", name: "San Francisco 49ers", color: "#aa0000" },
  { code: "SEA", name: "Seattle Seahawks", color: "#69be28" },
  { code: "TB", name: "Tampa Bay Buccaneers", color: "#d50a0a" },
  { code: "TEN", name: "Tennessee Titans", color: "#4b92db" },
  { code: "WAS", name: "Washington Commanders", color: "#5a1414" },
] as const;

export type TeamCode = (typeof TEAMS)[number]["code"];

export const teamName = (code: string) => TEAMS.find((team) => team.code === code)?.name ?? code;

export const teamPath = (code: string) => `/teams/${code.toLowerCase()}`;

export const teamColor = (code: string) => TEAMS.find((team) => team.code === code)?.color ?? "#a9bdc4";
