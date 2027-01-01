import type { Page } from "@playwright/test";

export const PAGES = ["/", "/matchup", "/teams", "/teams/sf", "/method"] as const;
export const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

/** Three.js stamps this attribute on every canvas it draws to. */
export const scenes = (page: Page) => page.locator("canvas[data-engine]");

export async function chooseMatchup(page: Page, kicking = "SF", opponent = "NYJ") {
  await page.getByLabel("Kicking team").selectOption(kicking);
  await page.getByLabel("Opponent").selectOption(opponent);
}
