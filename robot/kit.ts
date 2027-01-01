import { test as base, expect, type Locator, type Page } from '@playwright/test';
import { places } from './places';

/** One website, used the way a person uses it: by the words on the buttons. */
export class Website {
  readonly menu: Locator;
  constructor(readonly page: Page, readonly address: string, private readonly chooser: string) {
    this.menu = page.getByRole('navigation', { name: 'Main menu', includeHidden: true });
  }
  /** Each opening gives a private copy with fresh data, so no test can disturb another one. */
  async open() {
    await this.page.goto(this.address);
    await expect(this.page.getByText(this.chooser)).toBeVisible({ timeout: 45_000 });
  }
  async enter(first: string) {
    await this.page.getByRole('button', { name: first }).click();
    await expect(this.page.getByText(this.chooser)).toBeHidden();
    await expect(this.page.getByRole('heading', { level: 1 })).toBeVisible();
  }
  async leave() {
    await this.showMenu();
    await this.page.getByRole('button', { name: 'Log out' }).click();
    await expect(this.page.getByText(this.chooser)).toBeVisible();
  }
  /** On a phone, Jonaki keeps its menu behind a button. */
  async showMenu() {
    const open = this.page.getByRole('button', { name: 'Open the menu' });
    if (await open.isVisible()) await open.click();
  }
  async go(name: string) {
    await this.showMenu();
    const link = { name, exact: name !== 'Alerts' };
    await this.menu.getByRole('link', link).click();
    // First be sure that the new page is there. Without this line the robot sometimes checked the old page.
    await expect(this.menu.getByRole('link', { ...link, includeHidden: true })).toHaveAttribute('aria-current', 'page');
    await expect(this.page.getByRole('heading', { level: 1 })).toBeVisible();
    await this.page.getByText('Loading…').first().waitFor({ state: 'detached' }); // the title comes first, the data a moment later
  }
  async menuWords() {
    await this.showMenu();
    const words = await this.menu.getByRole('link').allInnerTexts();
    return words.map((w) => w.replace(/\s*\d+\s*$/, '').trim()); // "Alerts 3" is still "Alerts"
  }
  /**
   * Nothing may be wider than the screen. A page that moves sideways is a fault on a phone.
   * The size comes from the settings, not from window.innerWidth: a phone zooms out on a wide page, so that number grows with it.
   */
  async fits() {
    const wide = await this.page.evaluate(() => document.documentElement.scrollWidth);
    expect(wide, 'The page is wider than the screen').toBeLessThanOrEqual(this.page.viewportSize()!.width);
  }
}

/** Every website test also fails if the page reports an error that a visitor cannot see. */
export const test = base.extend<{ hidden: string[]; bank: Website; jonaki: Website }>({
  hidden: [async ({ page }, use) => {
    const found: string[] = [];
    page.on('pageerror', (e) => found.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') found.push(m.text()); });
    await use(found);
    expect(found, 'The page reported an error in the background').toEqual([]);
  }, { auto: true }],
  bank: async ({ page }, use) => { const site = new Website(page, places.bank, 'Or try one role'); await site.open(); await use(site); },
  jonaki: async ({ page }, use) => { const site = new Website(page, places.jonaki, 'Try one role'); await site.open(); await use(site); },
});
export { expect };
export type { Page };
export const step = test.step;

/** Links a test to the test case with the same meaning in Jonaki. */
export const covers = (number: string) => ({ annotation: { type: 'jonaki', description: number } });
