import { expect, step, test, type Website } from '../../robot/kit';

const title = 'Receipt number is missing on the print page';
const openBug = async (site: Website) => { await site.go('Bugs'); await site.page.getByRole('link', { name: title }).click(); };
const press = (site: Website, name: string) => site.page.getByRole('button', { name, exact: true }).first().click();
const inDialog = (site: Website, name: string) => site.page.getByRole('dialog').getByRole('button', { name, exact: true }).click();

async function report(site: Website, words: string) {
  await site.go('Bugs'); await press(site, 'Report a bug');
  await site.page.getByLabel('What is wrong?').fill(words);
}

test.describe('Jonaki', () => {
  test('A bug goes from found to fixed through three people', async ({ jonaki }) => {
    await step('Tania, the tester, reports a bug', async () => {
      await jonaki.enter('Tania'); await report(jonaki, title); await inDialog(jonaki, 'Save bug');
      await expect(jonaki.page.getByRole('link', { name: title })).toBeVisible(); await jonaki.leave();
    });
    await step('Nabila, the QA lead, gives it to Fahim', async () => {
      await jonaki.enter('Nabila'); await openBug(jonaki); await press(jonaki, 'Confirm');
      await jonaki.page.getByLabel('Who should fix it?').selectOption({ label: 'Fahim Chowdhury' });
      await inDialog(jonaki, 'Confirm'); await expect(jonaki.page.getByRole('dialog')).toBeHidden(); await jonaki.leave();
    });
    await step('Fahim, the developer, fixes it', async () => {
      await jonaki.enter('Fahim'); await openBug(jonaki); await press(jonaki, 'Start fixing'); await press(jonaki, 'Ready to check');
      await jonaki.page.getByRole('dialog').getByRole('textbox').fill('The number is printed now.'); await inDialog(jonaki, 'Ready to check');
      await expect(jonaki.page.getByRole('dialog')).toBeHidden();
    });
    await step('Fahim has no button to close his own fix', async () => {
      await expect(jonaki.page.getByRole('button', { name: 'It is fixed' })).toHaveCount(0); await jonaki.leave();
    });
    await step('Tania checks the fix and closes the bug', async () => {
      await jonaki.enter('Tania'); await openBug(jonaki); await press(jonaki, 'It is fixed');
      await expect(jonaki.page.getByRole('main').getByText('Fixed', { exact: true }).first()).toBeVisible();
    });
  });

  test('The same bug in other words gives a warning', async ({ jonaki }) => {
    await jonaki.enter('Tania');
    await step('Start a report that looks like an old bug', () => report(jonaki, 'transfer sent two times, twice on slow connection'));
    await step('The old bug is shown before saving', async () => {
      await expect(jonaki.page.getByText('Is it one of these')).toBeVisible();
      await expect(jonaki.page.getByRole('dialog').getByRole('link', { name: /Transfer is sent twice/ })).toBeVisible();
    });
  });

  test('A failed test becomes a bug in one step', async ({ jonaki }) => {
    await jonaki.enter('Tania');
    await step('Open the first test that is waiting', () => jonaki.page.getByRole('main').getByRole('link', { name: 'Every page in Bangla' }).click());
    await step('Say that it fails and describe it', async () => {
      await press(jonaki, 'It fails');
      await jonaki.page.getByRole('main').getByRole('textbox').first().fill('Some words stay in English.');
      await jonaki.page.getByLabel('What is wrong?').fill('Profile page stays in English');
      await press(jonaki, 'Save result');
      await expect(jonaki.page.getByText('Saved: Failed')).toBeVisible();
    });
    await step('The new bug is on the board', async () => { await jonaki.go('Bugs'); await expect(jonaki.page.getByRole('link', { name: 'Profile page stays in English' })).toHaveCount(1); });
  });

  test('A release with red checks needs a written reason', async ({ jonaki }) => {
    await jonaki.enter('Sharmin'); await jonaki.go('Release check');
    await step('1.1 is not ready', () => expect(jonaki.page.getByText('1.1 is not ready yet')).toBeVisible());
    await step('Releasing without a reason does nothing', async () => {
      await press(jonaki, 'Release 1.1'); await inDialog(jonaki, 'Release it anyway');
      await expect(jonaki.page.getByRole('dialog')).toBeVisible();
    });
    await step('With a reason it goes out, and the reason stays on the page', async () => {
      await jonaki.page.getByLabel('Why do you release anyway?').fill('The client needs it before Eid.'); await inDialog(jonaki, 'Release it anyway');
      await expect(jonaki.page.getByText('1.1 is out').first()).toBeVisible();
      await expect(jonaki.page.getByText('The client needs it before Eid.')).toBeVisible();
    });
  });

  test('A client sees only their own reports and no inside talk', async ({ jonaki }) => {
    await jonaki.enter('Kamal'); await jonaki.go('My reports');
    await step('Open a report', () => jonaki.page.getByRole('link', { name: /Money is sent twice/ }).click());
    await step('There is no history and no step button', async () => {
      await expect(jonaki.page.getByRole('heading', { name: 'Comments' })).toBeVisible();
      await expect(jonaki.page.getByRole('heading', { name: 'History' })).toHaveCount(0);
      await expect(jonaki.page.getByRole('button', { name: 'Confirm' })).toHaveCount(0);
    });
  });
});
