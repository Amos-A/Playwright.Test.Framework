import { test as base } from 'playwright-bdd';
import { loadTestData, type TestData } from '@data/data';
import { ExamplePage } from '@pages/pom.page';
import { SignInPage } from '@pages/sign-in.page';
import { createLogger } from '@lib/logger.lib';
import type { ScenarioState } from './types';

type Fixtures = {
  examplePage: ExamplePage;
  signInPage: SignInPage;
  testData: TestData[];
  scenarioState: ScenarioState;
  logger: ReturnType<typeof createLogger>;
};

export const test = base.extend<Fixtures>({
  examplePage: async ({ page }, use) => {
    await use(new ExamplePage(page));
  },
  signInPage: async ({ page }, use) => {
    await use(new SignInPage(page));
  },
  testData: async ({}, use) => {
    await use(await loadTestData());
  },
  scenarioState: async ({}, use) => {
    await use({});
  },
  logger: async ({}, use, testInfo) => {
    const logger = createLogger(testInfo.title);
    await use(logger);
    if (testInfo.status !== testInfo.expectedStatus) {
      logger.error('Scenario did not finish with the expected status', {
        status: testInfo.status,
        expectedStatus: testInfo.expectedStatus,
        retry: testInfo.retry,
      });
    }
  },
});

export { expect } from '@playwright/test';
