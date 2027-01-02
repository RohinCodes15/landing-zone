import Link from "next/link";
import { ViewToggle } from "@/components/view-toggle";

const NAV_LINKS = [
  { href: "/matchup", label: "Matchup" },
  { href: "/teams", label: "Teams" },
  { href: "/method", label: "Method" },
] as const;

export function SiteHeader() {
  return (
    <header style={{ viewTransitionName: "site-header" }} className="relative z-20 bg-night/80">
      <nav
        aria-label="Main"
        className="mx-auto flex min-h-18 max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 sm:px-6"
      >
        <Link href="/" className="mr-auto font-display text-lg font-extrabold">
          Landing Zone
        </Link>
        <ul className="flex gap-5">
          {NAV_LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="-my-3 inline-block py-3 hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <ViewToggle />
      </nav>
    </header>
  );
}
