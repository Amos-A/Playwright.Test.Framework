import { createBdd } from 'playwright-bdd';
import { z } from 'zod';
import { expect, test } from '@fixtures/test.fixture';

const { When, Then } = createBdd(test);

const headlinesResponseSchema = z.object({
  headlines: z.array(z.object({
    title: z.string().min(1),
    category: z.string().min(1),
  }).strict()).min(1),
}).strict();
const updatedHeadlineResponseSchema = z.object({
  headline: z.object({
    title: z.string().min(1),
    category: z.string().min(1),
  }).strict(),
}).strict();

When('I request the demo promo headlines', async ({ request, scenarioState, logger }) => {
  const response = await request.get('/api/headlines');
  logger.debug(`Response headers: ${JSON.stringify(response.headers())} \n Response body: ${JSON.stringify(await response.json())}`);
  scenarioState.apiResult = { status: response.status(), body: await response.json() };
  logger.info('Requested demo promo headlines', { status: response.status() });
});

Then('the API response includes {string} in the {string} category', async ({ scenarioState, logger }, title: string, category: string) => {
  expect(scenarioState.apiResult?.status).toBe(200);
  const response = headlinesResponseSchema.parse(scenarioState.apiResult?.body);
  expect(response.headlines).toContainEqual({ title, category });
  logger.info('Verified demo promo headline response', { title, category });
});

When('I update the {string} headline to {string}', async ({ request, scenarioState, logger }, category: string, title: string) => {
  const response = await request.patch('/api/headlines', { data: { category, title } });
  scenarioState.apiResult = { status: response.status(), body: await response.json() };
  logger.info('Submitted headline update', { category, status: response.status() });
});

Then('the API accepts the headline update', async ({ scenarioState, logger }) => {
  expect(scenarioState.apiResult?.status).toBe(200);
  const response = updatedHeadlineResponseSchema.parse(scenarioState.apiResult?.body);
  logger.info('API accepted headline update', response.headline);
});

Then('the API reports that the headline category was not found', async ({ scenarioState, logger }) => {
  expect(scenarioState.apiResult).toEqual({
    status: 404,
    body: { error: 'headline_not_found' },
  });
  logger.info('Headline update correctly rejected an unknown category');
});