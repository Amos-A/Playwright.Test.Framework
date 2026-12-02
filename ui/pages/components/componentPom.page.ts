import type { Locator, Page } from '@playwright/test';

export class HeaderComponent {
// Header component POM
// Keeping the locators private for encapsulation. Any interaction should go through public methods.
  private readonly page: Page;
  private root: Locator;
  private logoLink: Locator;
  private homeLink: Locator;
  private newsLink: Locator;
  private sportLink: Locator;
  private weatherLink: Locator;
  private signInLink: Locator;
// Registies of locators can be used for locators that are of a common type such as links, 
// making it easier to perform action on the them by name.
// We can now create public methods to interact with links, such as clicking them, getting visibility ect.
  private linkRegistry: Record<string, Locator>;

  constructor(page: Page) {
    this.page = page;
    this.root = this.page.getByRole('banner');
    this.logoLink = this.root.getByRole('link', { name: /^(DEMO) Homepage$/ });
    this.homeLink = this.root.getByRole('link', { name: 'Home', exact: true });
    this.newsLink = this.root.getByRole('link', { name: 'News', exact: true });
    this.sportLink = this.root.getByRole('link', { name: 'Sport', exact: true });
    this.weatherLink = this.root.getByRole('link', { name: 'Weather', exact: true });
    this.signInLink = this.root.getByRole('link', { name: 'Sign in', exact: true });
    this.linkRegistry = {
      home: this.homeLink,
      news: this.newsLink,
      sport: this.sportLink,
      weather: this.weatherLink,
      signIn: this.signInLink,
    };
  }

  async isLogoVisible(): Promise<boolean> {
    return await this.logoLink.isVisible();
  }
  async goHome(): Promise<void> {
    await this.homeLink.click();
  }
  private getLink(name: string): Locator {
    const link = this.linkRegistry[name];
    if (!link) {
      throw new Error(`Link not found: ${name}. Link must be one of: ${Object.keys(this.linkRegistry).join(', ')}`);
    }
    return link;
  }
  public async clickLink(name: string): Promise<void> {
    await this.getLink(name).click();
  }
  public async isLinkVisible(name: string): Promise<boolean> {
    return await this.getLink(name).isVisible();
  }


}
