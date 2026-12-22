// NURVUS's stress tests (npm run test:stress from the root): components under the heaviest realistic use, in Chrome,
// Firefox and Safari's engine. One test at a time: they time frames, so they must not share the machine.
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.NURVUS_STRESS_PORT || 4296);
const viewport = { width: 1440, height: 820 };

export default defineConfig({
  testDir: './stress',
  globalSetup: './support/setup.mjs',
  timeout: 120_000,
  expect: { timeout: 30_000 },
  workers: 1,
  reporter: [['list']],
  outputDir: './.cache/results',
  use: { baseURL: `http://127.0.0.1:${PORT}` },
  webServer: { command: `node support/server.mjs ${PORT}`, url: `http://127.0.0.1:${PORT}/ready`, reuseExistingServer: false },
  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'], viewport } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport } },
    { name: 'iphone', use: { ...devices['iPhone 15'] } }, // WebKit as an iPhone: touch, its screen, 3 px per px
  ],
});
