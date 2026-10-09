import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  fullyParallel: false,
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  use: { baseURL: "http://localhost:3107" },
  webServer: {
    command: "npm run setup && npm run dev -- --port 3107",
    url: "http://localhost:3107/",
    timeout: 180000,
    reuseExistingServer: false,
    env: { DATABASE_URL: "./data/e2e.db", ASSISTANT_LLM: "off" },
  },
});
