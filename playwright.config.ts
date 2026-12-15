import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Use a system or pre-installed Chromium when one exists; otherwise Playwright's own.
const executablePath = [process.env.PW_CHROMIUM, "/usr/bin/google-chrome", "/opt/pw-browsers/chromium"].find(
  (path) => path && existsSync(path),
);

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:4173",
    headless: true,
    launchOptions: {
      executablePath,
      args: ["--disable-gpu", "--no-sandbox"],
    },
    viewport: { width: 1440, height: 900 },
  },
  projects: [
    {
      name: "reduced-motion",
      use: { reducedMotion: "reduce" },
    },
    {
      name: "full-motion",
      use: { reducedMotion: "no-preference" },
    },
  ],
  webServer: {
    command: "npm run preview",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
