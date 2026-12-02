import type { Locator, Page } from '@playwright/test';

export class SignInPage {
    private readonly page: Page;
    private heading: Locator;
    private username: Locator;
    private password: Locator;
    private signInBtn: Locator;
    private forgotPasswordBtn: Locator;

  constructor( page: Page) {
    this.page = page;
    this.heading = this.page.getByRole('heading', { level: 1 });
    this.username = this.page.getByLabel('Username', { exact: true });
    this.password = this.page.getByLabel('Password', { exact: true });
    this.signInBtn = this.page.getByRole('button', { name: 'Sign in', exact: true });
    this.forgotPasswordBtn = this.page.getByRole('button', { name: 'Forgot password', exact: true });
  }

  get headingText() {
    return this.heading.textContent();
  }

  async open(): Promise<void> {
    await this.page.goto('/sign-in', { waitUntil: 'domcontentloaded' });
  }

  async fillSignInForm(username: string, password: string): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
  }
  async signInClick(): Promise<void> {
    await this.signInBtn.click();
  }

  async forgotPassword(): Promise<void> {
    await this.forgotPasswordBtn.click();
  }

}