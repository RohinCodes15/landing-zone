import Link from "next/link";

const NAV_LINKS = [
  { href: "/matchup", label: "Matchup" },
  { href: "/teams", label: "Teams" },
  { href: "/method", label: "Method" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-current/15">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4"
      >
        <Link href="/" className="font-semibold">
          Landing Zone
        </Link>
        <ul className="flex gap-5">
          {NAV_LINKS.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
