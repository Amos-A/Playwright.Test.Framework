import { mkdir } from 'node:fs/promises';
import { test as setup, expect } from '@playwright/test';
import { ExamplePage } from '@pages/pom.page';

setup('Accept Demo Page cookies and save browser state', async ({ page, context, browser, baseURL }) => {
  const homePage = new ExamplePage(page);
  await homePage.open();
  await homePage.cookiesComponent.acceptCookies();

  await mkdir('.playwright', { recursive: true });
  await context.storageState({ path: '.playwright/cookie-state.json' });

  const savedContext = await browser.newContext({
    baseURL,
    storageState: '.playwright/cookie-state.json',
  });
  try {
    const savedPage = await savedContext.newPage();
    await new ExamplePage(savedPage).open();
    await expect(savedPage.getByTestId('accept-button')).toBeHidden();
  } finally {
    await savedContext.close();
  }
});