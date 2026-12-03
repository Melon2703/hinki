import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3210" },
  webServer: {
    command: "pnpm start --hostname 127.0.0.1 --port 3210",
    url: "http://127.0.0.1:3210",
    timeout: 60_000,
  },
});
