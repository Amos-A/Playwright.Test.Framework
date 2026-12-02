import { defineConfig, devices } from '@playwright/test';
import { defineBddProject } from 'playwright-bdd';
import { env } from '@lib/env.lib';

const uiProject = defineBddProject({
  name: 'UI tests',
  features: ['ui/features/**/*.feature'],
  steps: ['ui/steps/**/*.ts', 'fixtures/test.fixture.ts'],
  tags: env.USE_DEMO_APP ? undefined : 'not @demo',
});

const apiProject = defineBddProject({
  name: 'API tests',
  features: ['api/features/**/*.feature'],
  steps: ['api/steps/**/*.ts', 'fixtures/test.fixture.ts'],
  tags: env.USE_DEMO_APP ? undefined : 'not @demo',
});

export default defineConfig({
  fullyParallel: true,
  forbidOnly: env.CI,
  retries: env.CI ? 2 : 0,
  workers: env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  outputDir: 'test-results',
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/results.xml' }],
  ],
  use: {
    baseURL: env.BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testDir: './setup',
      testMatch: /.*\.setup\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: { cookies: [], origins: [] },
      },
    },
    {
      ...uiProject,
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.playwright/cookie-state.json',
      },
    },
    {
      ...apiProject,
      fullyParallel: false,
      workers: 1,
    },
  ],
  webServer: env.USE_DEMO_APP
    ? {
        command: 'npm run demo',
        url: env.BASE_URL,
        reuseExistingServer: false,
        timeout: 30_000,
      }
    : undefined,
});
