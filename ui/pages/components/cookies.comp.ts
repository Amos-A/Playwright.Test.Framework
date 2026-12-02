import type { Locator, Page } from '@playwright/test';

export class CookiesComponent {
  private readonly page: Page;
  private  acceptBtn: Locator;
  private rejectBtn: Locator;
  private settingsBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.acceptBtn = this.page.getByTestId('accept-button');
    this.rejectBtn = this.page.getByTestId('reject-button');
    this.settingsBtn = this.page.getByTestId('settings-button');
  }

  async acceptCookies() {
    await this.acceptBtn.click();
    await this.acceptBtn.waitFor({ state: 'hidden' });
  }

  async rejectCookies() {
    if (await this.rejectBtn.isVisible()) {
      await this.rejectBtn.click();
    }
  }

  async openSettings() {
    if (await this.settingsBtn.isVisible()) {
      await this.settingsBtn.click();
    }
  }
}