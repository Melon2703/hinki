import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/performance",
  outputDir: "./performance-results/runtime",
  timeout: 150_000,
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:3211",
    trace: "retain-on-failure",
    actionTimeout: 12_000,
  },
  webServer: {
    command: "pnpm start --hostname 127.0.0.1 --port 3211",
    url: "http://127.0.0.1:3211",
    timeout: 60_000,
  },
  projects: [
    { name: "desktop-chromium", use: devices["Desktop Chrome"] },
    { name: "android-chromium", use: devices["Pixel 7"] },
    { name: "iphone-webkit", use: devices["iPhone 13"] },
    {
      name: "android-throttled",
      testMatch: "journeys.spec.ts",
      metadata: { throttle: true },
      use: devices["Pixel 7"],
    },
  ],
});
