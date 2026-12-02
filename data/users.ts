import { readFile } from 'node:fs/promises';
import { z } from 'zod';

const usersSchema = z.array(z.object({
  username: z.string().min(1),
  password: z.string().min(1),
})).min(1);

export type DemoUser = z.infer<typeof usersSchema>[number];

export async function loadDemoUsers(): Promise<DemoUser[]> {
  const json = await readFile(new URL('./data.json', import.meta.url), 'utf8');
  return usersSchema.parse(JSON.parse(json));
}