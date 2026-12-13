import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:4173",
    headless: true,
    launchOptions: {
      executablePath: "/usr/bin/google-chrome",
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
