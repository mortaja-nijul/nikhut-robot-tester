import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, step, test } from '../../robot/kit';

/** Looks for faults that stop people who use a screen reader, a keyboard, or have weak eyes (WCAG 2.1, levels A and AA). */
async function look(page: Page, name: string) {
  await step(name, async () => {
    await page.waitForTimeout(400); // wait until nothing is fading
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const found = violations.map((v) => `${v.help} (${v.nodes.length}×): ${v.nodes[0].target.join(' ')}`);
    expect(found, `${name} has faults`).toEqual([]);
  });
}

test.describe('Bank', () => {
  test('Accessibility: pages of a customer', async ({ bank }) => {
    await look(bank.page, 'Login page');
    await bank.enter('Ayesha');
    for (const name of ['Home', 'Send money', 'Cards', 'Savings', 'Security']) { await bank.go(name); await look(bank.page, name); }
  });
  test('Accessibility: pages of the staff', async ({ bank }) => {
    await bank.enter('Nusrat');
    for (const name of ['Overview', 'Approvals', 'Accounts']) { await bank.go(name); await look(bank.page, name); }
  });
  test('Accessibility: dark colours', async ({ bank }) => {
    await bank.enter('Ayesha');
    await bank.page.getByRole('button', { name: 'Use dark colours' }).click();
    for (const name of ['Home', 'Send money', 'Cards']) { await bank.go(name); await look(bank.page, `${name}, dark`); }
  });
});
test.describe('Jonaki', () => {
  test('Accessibility: pages of the team', async ({ jonaki }) => {
    await look(jonaki.page, 'Login page');
    await jonaki.enter('Nabila');
    for (const name of ['My work', 'Bugs', 'Test cases', 'Test runs', 'Coverage', 'Release check', 'Reports']) { await jonaki.go(name); await look(jonaki.page, name); }
  });
  test('Accessibility: the form for a new bug', async ({ jonaki }) => {
    await jonaki.enter('Tania'); await jonaki.go('Bugs');
    await jonaki.page.getByRole('button', { name: 'Report a bug' }).click();
    await look(jonaki.page, 'Report a bug');
  });
});
