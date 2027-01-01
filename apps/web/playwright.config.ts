import { defineConfig } from "@playwright/test";

const PORT = 3100;

/** Real GPU drawing where the machine has it. Without it the 3D tests are skipped, not silently passed. */
const gpu = process.platform === "darwin" ? ["--use-angle=metal"] : ["--enable-gpu"];

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  // Browsers drawing side by side fight over one graphics card, which is slower than taking turns.
  workers: 1,
  timeout: 30_000,
  reporter: "list",
  use: {
    baseURL: process.env.BASE_URL ?? `http://localhost:${PORT}`,
    channel: "chrome",
    actionTimeout: 10_000,
    launchOptions: { args: gpu },
  },
  webServer: process.env.BASE_URL
    ? undefined
    : { command: `npx next start -p ${PORT}`, port: PORT, reuseExistingServer: true },
});
