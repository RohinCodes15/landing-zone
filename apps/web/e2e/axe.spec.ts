import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { PAGES, PHONE, chooseMatchup, scenes } from "./helpers";

const VISITS = [
  { name: "3D", options: {}, drawn: true },
  { name: "3D on a phone", options: PHONE, drawn: true },
  { name: "reduced motion", options: { contextOptions: { reducedMotion: "reduce" as const } }, drawn: false },
];

for (const { name, options, drawn } of VISITS) {
  test.describe(name, () => {
    test.use(options);
    for (const path of PAGES) {
      test(`${path} has no accessibility violations`, async ({ page }) => {
        await page.goto(path);
        if (path === "/matchup") await chooseMatchup(page);
        if (drawn) {
          if (path === "/method") await page.getByRole("heading", { name: "How we work out a range" }).scrollIntoViewIfNeeded();
          await expect(scenes(page).first()).toBeVisible();
        } else {
          await expect(page.getByRole("main")).toBeVisible();
          await expect(scenes(page)).toHaveCount(0);
        }
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map(({ id, nodes }) => [id, nodes.map(({ html }) => html)])).toEqual([]);
      });
    }
  });
}
