import { defineConfig, devices } from '@playwright/test';

const chrome = process.env.CHROME_PATH ? { launchOptions: { executablePath: process.env.CHROME_PATH } } : {};
const computer = { viewport: { width: 1366, height: 768 } };
const websites = 'websites/**/*.spec.ts';

export default defineConfig({
  testDir: 'tests',
  outputDir: '.run/files',
  snapshotPathTemplate: 'tests/checks/right-pictures/{arg}{ext}',
  fullyParallel: true,
  workers: Number(process.env.ROBOTS ?? 3),
  retries: 0, // a test that passes only the second time is not a passing test
  timeout: 90_000,
  expect: { timeout: 10_000, toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: 'disabled' } },
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['./robot/reporter.ts']],
  use: { locale: 'en-GB', timezoneId: 'Asia/Dhaka', screenshot: 'on', trace: 'off', contextOptions: { reducedMotion: 'reduce' } },
  projects: [
    { name: 'Servers', testMatch: 'servers/**/*.spec.ts' },
    { name: 'Chrome', testMatch: [websites, 'checks/**/*.spec.ts'], use: { ...devices['Desktop Chrome'], ...computer, ...chrome } },
    { name: 'Phone', testMatch: 'websites/roles.spec.ts', use: { ...devices['Pixel 7'], ...chrome } },
    { name: 'Firefox', testMatch: websites, use: { ...devices['Desktop Firefox'], ...computer } },
    { name: 'Safari', testMatch: websites, use: { ...devices['Desktop Safari'], ...computer } },
  ],
});
