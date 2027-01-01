import type { Metadata, Viewport } from "next";
import { Hepta_Slab, Sofia_Sans } from "next/font/google";
import { AmbientDust } from "@/components/ambient-dust";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const display = Hepta_Slab({ variable: "--type-display", subsets: ["latin"] });
const body = Sofia_Sans({ variable: "--type-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Landing Zone", template: "%s | Landing Zone" },
};

export const viewport: Viewport = { themeColor: "#06131a", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <AmbientDust />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
