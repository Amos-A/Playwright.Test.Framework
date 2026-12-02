import { createBdd } from 'playwright-bdd';
import { test, expect } from '@fixtures/test.fixture';

const { When, Then } = createBdd(test);

When('I open the local sign-in page', async ({ examplePage, signInPage, logger }) => {
  logger.info('Opening local sign-in page');
  await examplePage.header.clickLink('signIn');
  expect(await signInPage.headingText).toBe('Sign in');
  logger.info('Local sign-in page is ready');
});

When('I complete the sign in form with {string} and {string}', async ({ signInPage, logger }, username: string, password: string) => {
  await signInPage.fillSignInForm(username, password);
  logger.info('Filled sign-in form; credentials omitted');
});

When('I select the sign in button', async ({ signInPage, logger }) => {
  logger.info('Submitting sign-in form');
  await signInPage.signInClick();
});

Then('I see that sign in is successful', async ({ signInPage, logger }) => {
  expect(await signInPage.headingText).toBe('Sign in successful');
  logger.info('Sign-in succeeded');
});

Then('I see that sign in failed', async ({ signInPage, logger }) => {
  expect(await signInPage.headingText).toBe('Sign in failed');
  logger.info('Sign-in was rejected');
});

When('I select forgot password', async ({ signInPage, logger }) => {
  logger.info('Opening forgot-password page');
  await signInPage.forgotPassword();
});

Then('I see the forgotten credentials message', async ({ signInPage, logger }) => {
  expect(await signInPage.headingText).toBe('We are sorry you lost your credentials.');
  logger.info('Forgot-password message displayed');
});