import { createBdd } from 'playwright-bdd';
import { test, expect } from '@fixtures/test.fixture';

const { Given, Then } = createBdd(test);

Given('I navigate to the base URL', async ({ examplePage, logger }) => {
  logger.info('Opening Demo Home');
  await examplePage.open();
  expect(await examplePage.header.isLogoVisible()).toBe(true);
});

Then('I get the promo headline', async ({ examplePage, logger }) => {
 
  const headline = await examplePage.getPromoHeadline();
  expect(headline).not.toBe('');
  logger.info('Demo Home promo headline', { headline });
  await test.info().attach('Demo Home promo headline', {
    body: headline,
    contentType: 'text/plain',
  });
});
