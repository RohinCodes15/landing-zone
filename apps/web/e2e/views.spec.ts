import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { TEAMS } from "../src/lib/teams";
import { PAGES, PHONE, chooseMatchup, scenes } from "./helpers";

/** A drawn stadium makes a far larger PNG than a blank canvas does. */
const DRAWN_BYTES = 150_000;
const looksDrawn = (page: Page) =>
  expect.poll(async () => (await page.screenshot()).byteLength, { timeout: 15_000 }).toBeGreaterThan(DRAWN_BYTES);

/** The middle of a label inside a scene, and its lower edge. */
async function labelAt(page: Page, text: string) {
  const box = await page.locator("[aria-hidden] span, [aria-hidden] .scene-label").filter({ hasText: text }).first().boundingBox();
  if (!box) throw new Error(`No label says ${text}`);
  return { x: box.x + box.width / 2, bottom: box.y + box.height };
}

const panel = (page: Page) => page.locator("[aria-live=polite]").first();

test("the season and landing spot can be changed from the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "All three" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(panel(page)).toContainText("kicks in 2024.");
  await expect(page.getByRole("table")).toContainText("by landing spot, 2024");
  await page.getByRole("radio", { name: "Deep Landing Zone" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(panel(page).getByRole("heading")).toHaveText("Mid Landing Zone");
});

test("the game situation controls change the table", async ({ page }) => {
  await page.goto("/matchup");
  const region = page.getByRole("region", { name: "Game situation" });
  const table = region.getByRole("table");
  const before = await table.innerText();
  await page.getByRole("radio", { name: "1st" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "2nd" })).toBeChecked();
  await expect.poll(() => table.innerText()).not.toBe(before);
  for (const name of ["Ahead by 8+", "Wind 15+ mph"]) {
    const last = await table.innerText();
    await page.getByText(name, { exact: true }).click();
    await expect.poll(() => table.innerText()).not.toBe(last);
  }
  await page.getByText("Overtime", { exact: true }).click();
  await expect(region).toContainText("No kickoffs in this situation yet");
  await expect(table).toHaveCount(0);
});

test("a link can carry the teams, and picking a team updates it", async ({ page }) => {
  await page.goto("/matchup?kicking=SF&opponent=NYJ");
  await expect(panel(page)).toContainText("San Francisco 49ers kicking to New York Jets");
  await page.getByLabel("Opponent").selectOption("KC");
  await expect(page).toHaveURL(/kicking=SF&opponent=KC/);
  await page.goto("/matchup?kicking=nope");
  await expect(panel(page)).toContainText("Choose both teams");
});

test("the scouting sheet prints on one page for every opponent", async ({ page }) => {
  await page.addInitScript(() => {
    window.print = () => document.documentElement.setAttribute("data-printed", "");
  });
  await page.goto("/matchup");
  await chooseMatchup(page, "TB", "NE");
  await expect(panel(page)).toContainText("top returner");
  await page.getByRole("button", { name: "Print scouting sheet" }).click();
  await expect(page.locator("html[data-printed]")).toBeAttached();

  // Print before emulating print media, because switching that on and off can make Chrome fail the next PDF.
  for (const { code } of TEAMS.filter((team) => team.code !== "TB")) {
    await chooseMatchup(page, "TB", code);
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
    expect(pdf.match(/\/Type\s*\/Page\b/g), code).toHaveLength(1);
  }

  const sheet = page.locator(".scouting-sheet");
  await expect(sheet).toBeHidden();
  await page.emulateMedia({ media: "print" });
  await expect(sheet).toBeVisible();
  await expect(page.getByRole("navigation")).toBeHidden();
  await page.emulateMedia({ media: null });

  // The matchup page stays mounted after leaving it, and must not change how other pages print.
  await page.getByRole("link", { name: "Teams", exact: true }).click();
  await expect(page).toHaveURL(/\/teams$/);
  await expect(page.locator("html.prints-sheet")).toHaveCount(0);
});

test("clicking a column opens its details", async ({ page }) => {
  await page.goto("/");
  // The scene only loads once it is near the screen.
  await page.getByRole("group", { name: "Season" }).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 500);
  await expect(page.locator(".scene-label").first()).toBeVisible();
  await page.waitForTimeout(2500); // The columns grow into place.
  const { x, bottom } = await labelAt(page, "Mid Zone");
  await page.mouse.click(x, bottom + 60);
  await expect(panel(page).getByRole("heading")).toHaveText("Mid Landing Zone");
});

test("hovering an orb labels it and clicking opens the team", async ({ page }) => {
  await page.goto("/teams");
  await expect(page.getByText("LA", { exact: true }).first()).toBeVisible();
  await page.waitForTimeout(1000);
  const { x, bottom } = await labelAt(page, "PHI");
  await page.mouse.move(x, bottom + 30);
  await expect(page.locator(".scene-label-on")).toContainText("PHI");
  await page.mouse.click(x, bottom + 30);
  await expect(page).toHaveURL(/\/teams\/phi$/);
});

test("scenes still draw after leaving a page and coming back", async ({ page }) => {
  await page.goto("/");
  await looksDrawn(page);
  await page.getByRole("link", { name: "Matchup", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Matchup", exact: true })).toBeVisible();
  await looksDrawn(page);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await looksDrawn(page);
  await expect(page.getByRole("button", { name: /3D view on/ })).toBeVisible();
});

test("the 3D switch turns every scene off and is remembered", async ({ page }) => {
  await page.goto("/");
  await expect(scenes(page).first()).toBeVisible();
  await page.getByRole("button", { name: /3D view/ }).click();
  await expect(scenes(page)).toHaveCount(0);
  await page.goto("/teams/sf");
  await expect(page.getByRole("table").first()).toBeVisible();
  await expect(scenes(page)).toHaveCount(0);
});

test("losing the graphics context falls back to the 2D view", async ({ page }) => {
  await page.goto("/teams/sf");
  await expect(scenes(page).first()).toBeVisible();
  await page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>("canvas[data-engine]");
    canvas?.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
  });
  await expect(scenes(page)).toHaveCount(0);
  await expect(page.getByRole("table").first()).toBeVisible();
});

test("without WebGL every page shows its 2D view", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith("webgl") ? null : Reflect.apply(getContext, this, [type, ...rest]);
    } as typeof getContext;
  });
  for (const path of PAGES) {
    await page.goto(path);
    if (path === "/matchup") {
      await chooseMatchup(page);
      await expect(panel(page)).toContainText("Best target");
    } else {
      await expect(page.getByRole("table").first()).toBeVisible();
    }
    await expect(scenes(page)).toHaveCount(0);
  }
});

test.describe("on a phone", () => {
  test.use(PHONE);
  test("a vertical swipe over a scene scrolls the page", async ({ page }) => {
    await page.goto("/teams");
    await expect(scenes(page).first()).toBeVisible();
    const box = await scenes(page).first().boundingBox();
    if (!box) throw new Error("No scene");
    const session = await page.context().newCDPSession(page);
    await session.send("Input.synthesizeScrollGesture", {
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
      yDistance: -300,
      gestureSourceType: "touch",
    });
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(150);
  });
});
