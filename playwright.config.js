import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/browser",
  timeout: 60000,
  use: {
    headless: true,
    viewport: { width: 1440, height: 1100 },
    ...(process.env.PLAYWRIGHT_CHROME ? { channel: "chrome" } : {}),
  },
  webServer: {
    command: "npm run dev -- --port 5197 --strictPort",
    url: "http://localhost:5197",
    reuseExistingServer: false,
  },
});
