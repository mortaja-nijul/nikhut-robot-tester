import type { Page } from '@playwright/test';
import { expect, step, test } from '../../robot/kit';

/**
 * Compares a page with a saved "right" picture. It finds changes that no word test can see: a moved button, a wrong colour.
 * Dates change every day, so they are covered first. Every computer draws letters a little differently, so this runs in a box: robot/docker.sh npx playwright test pictures
 * When a change is wanted, add --update-snapshots.
 */
async function same(page: Page, name: string, file: string) {
  await step(`${name} looks the same as the saved picture`, async () => {
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);
    await expect(page).toHaveScreenshot(`${file}.png`, { mask: [page.getByText(/\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/)] });
  });
}
test.describe('Bank', () => {
  test('Pictures: login and send money', async ({ bank }) => {
    await same(bank.page, 'Login page', 'bank-login');
    await bank.enter('Ayesha'); await bank.go('Send money'); await bank.page.getByRole('row').nth(1).waitFor();
    await same(bank.page, 'Send money', 'bank-send');
  });
  test('Pictures: the cheque desk of the teller', async ({ bank }) => {
    await bank.enter('Rafiq'); await bank.go('Cheques'); await bank.page.getByRole('row').nth(1).waitFor();
    await same(bank.page, 'Cheques', 'bank-cheques');
  });
});
test.describe('Jonaki', () => {
  test('Pictures: login and bug board', async ({ jonaki }) => {
    await same(jonaki.page, 'Login page', 'jonaki-login');
    await jonaki.enter('Nabila'); await jonaki.go('Bugs'); await jonaki.page.getByText('BANK-8').waitFor();
    await same(jonaki.page, 'Bug board', 'jonaki-board');
  });
  test('Pictures: coverage and release check', async ({ jonaki }) => {
    await jonaki.enter('Nabila'); await jonaki.go('Coverage'); await jonaki.page.getByText('R10').waitFor();
    await same(jonaki.page, 'Coverage', 'jonaki-coverage');
    await jonaki.go('Release check'); await jonaki.page.getByText('1.1 is not ready yet').waitFor();
    await same(jonaki.page, 'Release check', 'jonaki-release');
  });
});
