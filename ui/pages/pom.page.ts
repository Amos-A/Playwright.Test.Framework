import type { Locator, Page } from '@playwright/test';
import { HeaderComponent } from '@components/componentPom.page';
import { CookiesComponent } from '@components/cookies.comp';

export class ExamplePage {
  private readonly page: Page;
  public header: HeaderComponent;
  private main: Locator;
  private heading: Locator;
  //private newsHeadlinesHeading: Locator;
  private promos: Locator;
  private promoHeadline: Locator;
  public cookiesComponent: CookiesComponent;

  constructor(page: Page) {
    this.page = page;
    this.header = new HeaderComponent(this.page);
    this.main = this.page.getByRole('main');
    this.heading = this.main.getByRole('heading', { name: /^(?:BBC|DEMO) Homepage$/ });
    //this.newsHeadlinesHeading = this.main.getByRole('heading', { name: 'News headlines', exact: true });
    this.promos = this.main.getByTestId('promo');
    this.promoHeadline = this.promos.first().getByRole('heading', { level: 3 });
    this.cookiesComponent = new CookiesComponent(this.page);
  }

  async open(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.heading.waitFor({ state: 'visible' });
  }

  async getPromoHeadline(): Promise<string> {
    await this.promoHeadline.waitFor({ state: 'visible' });
    return (await this.promoHeadline.innerText()).trim();
  }
}
