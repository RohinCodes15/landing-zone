import type { Metadata } from "next";
import Link from "next/link";
import { Column, Page } from "@/components/page";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <Page>
      <Column className="pt-10">
        <h1 className="text-3xl font-bold sm:text-4xl">Page not found</h1>
        <p className="mt-3 text-lg">
          Nothing lives at this address. Go to the <Link href="/" className="underline">home page</Link> or{" "}
          <Link href="/teams" className="underline">all teams</Link>.
        </p>
      </Column>
    </Page>
  );
}
