import { readFile } from 'node:fs/promises';
import { parse } from 'csv-parse/sync';
import { z } from 'zod';

const recordSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  expectedGreeting: z.string().trim().min(1),
}).strict();

export type TestData = z.infer<typeof recordSchema>;
export async function loadTestData(): Promise<TestData[]> {
  const content = await readFile(new URL('./data.csv', import.meta.url), 'utf8');
  const parsed: unknown = parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
  });
  const records = z.array(recordSchema).min(1).parse(parsed);
  const ids = new Set<string>();
  for (const record of records) {
    if (ids.has(record.id)) throw new Error(`Duplicate CSV data id: "${record.id}"`);
    ids.add(record.id);
  }
  return records;
}
