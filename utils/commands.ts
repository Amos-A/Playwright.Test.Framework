import type { Locator, Page } from '@playwright/test';

export async function reloadAndWait(page: Page, readyLocator: Locator): Promise<void> {
  await page.reload();
  await readyLocator.waitFor({ state: 'visible' });
}

export function findById<T extends { id: string }>(records: readonly T[], id: string): T {
  const record = records.find(item => item.id === id);
  if (!record) throw new Error(`No CSV test data found for id: "${id}"`);
  return record;
}
