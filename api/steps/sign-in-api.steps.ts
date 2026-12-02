import { createBdd } from 'playwright-bdd';
import { expect, test } from '@fixtures/test.fixture';

const { When, Then } = createBdd(test);

When('I submit {string} and {string} to the sign-in API', async ({ request, scenarioState, logger }, username: string, password: string) => {
  logger.info('Sending sign-in API request; credentials omitted');
  const response = await request.post('/api/sign-in', { data: { username, password } });
  const body = await response.json();
  scenarioState.apiResult = { status: response.status(), body };
  logger.info('Received sign-in API response', {
    status: response.status(),
    authenticated: typeof body === 'object' && body !== null && 'authenticated' in body
      ? body.authenticated
      : undefined,
  });
});

Then('the sign-in API confirms authentication without returning credentials', async ({ scenarioState, logger }) => {
    
    expect(scenarioState.apiResult).toEqual({ status: 200, body: { authenticated: true } });
  logger.info('Sign-in API accepted the registered credentials without returning them');
});

Then('the sign-in API rejects the credentials without revealing account details', async ({ scenarioState, logger }) => {
  expect(scenarioState.apiResult).toEqual({ status: 401, body: { authenticated: false } });
  logger.info('Sign-in API rejected credentials with a generic response');
});

When('I submit malformed JSON to the sign-in API', async ({ request, scenarioState, logger }) => {
  const response = await request.post('/api/sign-in', {
    data: '{"username":',
    headers: { 'content-type': 'application/json' },
  });
  scenarioState.apiResult = { status: response.status(), body: await response.json() };
  logger.info('Submitted malformed JSON to sign-in API', { status: response.status() });
});

When('I submit invalid fields to the sign-in API', async ({ request, scenarioState, logger }) => {
  const response = await request.post('/api/sign-in', { data: { username: '', password: 42 } });
  scenarioState.apiResult = { status: response.status(), body: await response.json() };
  logger.info('Submitted invalid credential field types to sign-in API', { status: response.status() });
});

Then('the sign-in API reports an invalid request', async ({ scenarioState, logger }) => {
  expect(scenarioState.apiResult).toEqual({ status: 400, body: { error: 'invalid_request' } });
  logger.info('Sign-in API correctly identified an invalid request');
});

When('I submit form data to the sign-in API', async ({ request, scenarioState, logger }) => {
  const response = await request.post('/api/sign-in', {
    form: { username: 'test-user', password: 'test-password' },
  });
  scenarioState.apiResult = { status: response.status(), body: await response.json() };
  logger.info('Submitted unsupported form content type to sign-in API', { status: response.status() });
});

Then('the sign-in API reports an unsupported media type', async ({ scenarioState, logger }) => {
  expect(scenarioState.apiResult).toEqual({ status: 415, body: { error: 'unsupported_media_type' } });
  logger.info('Sign-in API correctly rejected the unsupported media type');
});