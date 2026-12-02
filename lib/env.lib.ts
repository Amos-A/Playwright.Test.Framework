import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import { z } from 'zod';

const envPath = fileURLToPath(new URL('../.env', import.meta.url));
if (existsSync(envPath)) {
  const result = config({ path: envPath, quiet: true });
  if (result.error) throw result.error;
}

const booleanSetting = z.enum(['true', 'false']).transform(value => value === 'true');
const demoURL = 'http://127.0.0.1:4173';
const envSchema = z.object({
  BASE_URL: z.string().trim().url().refine(
    value => ['http:', 'https:'].includes(new URL(value).protocol),
    'BASE_URL must use http or https',
  ),
  USERNAME: z.string().optional(),
  PASSWORD: z.string().optional(),
  USE_DEMO_APP: booleanSetting.default(false),
  DEBUG: booleanSetting.default(false),
  CI: booleanSetting.default(false),
}).superRefine((settings, context) => {
  if (settings.USE_DEMO_APP && settings.BASE_URL !== demoURL) {
    context.addIssue({
      code: 'custom',
      path: ['BASE_URL'],
      message: `The demo uses ${demoURL}. Set USE_DEMO_APP=false to test another application.`,
    });
  }
});

export const env = envSchema.parse(process.env);
