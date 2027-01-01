import { covers, expect, step, test, type Website } from '../../robot/kit';
import { demo } from '../../robot/places';

const ayesha = '1000000001', tanvir = '1000000002';
/** "৳ 1,23,456.50" -> 123456.5 */
const taka = (text: string) => Number(text.replace(/[^\d.]/g, ''));

/** The balance of Ayesha's savings account, read from the list on the Send money page. */
async function balance({ page }: Website) {
  const text = await page.getByLabel('From').locator('option').first().innerText();
  return taka(text.split('·')[1]);
}
async function fillTransfer(bank: Website, to: string, amount: string) {
  await bank.page.getByLabel('To account number').fill(to);
  await bank.page.getByLabel('Amount in taka').fill(amount);
  await bank.page.getByRole('button', { name: 'Check and continue' }).click();
}
const pin = (bank: Website) => bank.page.getByLabel('Your 5-digit PIN').fill(demo.pin);

test.describe('Bank', () => {
  test('A customer can log in with the right password', covers('BANK-T1'), async ({ bank }) => {
    await step('Write the email and the password', async () => {
      await bank.page.getByLabel('Email').fill('customer@demo.bank');
      await bank.page.getByLabel('Password').fill(demo.password);
    });
    await step('Press Log in', () => bank.page.getByRole('button', { name: 'Log in' }).click());
    await step('The menu of a customer opens', () => expect(bank.menu.getByRole('link', { name: 'Send money' })).toBeVisible());
  });

  test('Five wrong passwords lock the login', covers('BANK-T2'), async ({ bank, hidden }) => {
    const write = async (password: string) => {
      await bank.page.getByLabel('Email').fill('customer@demo.bank');
      await bank.page.getByLabel('Password').fill(password);
      await bank.page.getByRole('button', { name: 'Log in' }).click();
    };
    await step('Write a wrong password five times', async () => {
      for (let i = 1; i <= 5; i++) { await write(`Wrong-${i}-password`); await expect(bank.page.getByText(/not correct|too many/i)).toBeVisible(); }
    });
    await step('Now even the right password is refused', async () => {
      await write(demo.password);
      await expect(bank.page.getByText(/too many/i)).toBeVisible();
      await expect(bank.menu).toBeHidden();
    });
    hidden.length = 0; // refused logins are expected here
  });

  test('Sending money takes the right amount and shows a receipt', covers('BANK-T4'), async ({ bank }) => {
    await bank.enter('Ayesha'); await bank.go('Send money');
    const before = await step('Read the balance', () => balance(bank));
    await step('Write the account number and 1,000 taka', () => fillTransfer(bank, tanvir, '1000'));
    await step('The app shows part of the name before paying', () => expect(bank.page.getByText('T*** H***')).toBeVisible());
    await step('Write the PIN and send', async () => { await pin(bank); await bank.page.getByRole('button', { name: /^Send/ }).click(); });
    await step('A receipt is shown', async () => {
      await expect(bank.page.getByRole('heading', { name: 'Money sent' })).toBeVisible();
      await bank.page.getByRole('button', { name: 'Close' }).last().click();
    });
    await step('Exactly 1,000 taka is gone', () => expect.poll(() => balance(bank)).toBe(before - 1000));
  });

  test('Pressing Send twice quickly pays only once', covers('BANK-T5'), async ({ bank }) => {
    await bank.enter('Ayesha'); await bank.go('Send money');
    const before = await step('Read the balance', () => balance(bank));
    await step('Write a transfer of 500 taka', async () => { await fillTransfer(bank, tanvir, '500'); await pin(bank); });
    await step('Press Send two times, as fast as possible', () => bank.page.getByRole('button', { name: /^Send/ }).dblclick());
    await step('There is one receipt', async () => {
      await expect(bank.page.getByRole('heading', { name: 'Money sent' })).toBeVisible();
      await bank.page.getByRole('button', { name: 'Close' }).last().click();
    });
    await step('Only 500 taka is gone', async () => { await expect.poll(() => balance(bank)).toBe(before - 500); });
  });

  test('Sending more than the balance is refused', covers('BANK-T6'), async ({ bank }) => {
    await bank.enter('Tanvir'); await bank.go('Send money');
    const before = await balance(bank);
    await step('Send 1 taka more than the balance', async () => {
      await fillTransfer(bank, ayesha, String(before + 1)); await pin(bank);
      await bank.page.getByRole('button', { name: /^Send/ }).click();
    });
    await step('The app refuses and says why', () => expect(bank.page.getByText('There is not enough balance.')).toBeVisible());
  });

  test('One alert comes after a transfer', covers('BANK-T8'), async ({ bank }) => {
    await bank.enter('Ayesha');
    await step('Send 321 taka', async () => {
      await bank.go('Send money'); await fillTransfer(bank, tanvir, '321'); await pin(bank);
      await bank.page.getByRole('button', { name: /^Send/ }).click();
      await bank.page.getByRole('heading', { name: 'Money sent' }).waitFor();
      await bank.page.getByRole('button', { name: 'Close' }).last().click();
    });
    await step('Open Alerts and find exactly one alert for it', async () => {
      await bank.page.getByRole('link', { name: /^Alerts/ }).click();
      await expect(bank.page.getByRole('listitem').filter({ hasText: '321' })).toHaveCount(1);
    });
  });

  const payCheque = async (bank: Website, amount: string) => {
    await bank.page.getByLabel('Cheque number').fill('1000001');
    await bank.page.getByLabel('Amount in taka').fill(amount);
    await bank.page.getByLabel('Account of the person on the cheque').fill(tanvir);
    await bank.page.getByRole('button', { name: 'Check the name' }).click();
    await bank.page.getByRole('button', { name: 'Yes, pay it' }).click();
  };
  test('A cheque with the right amount is paid', covers('BANK-T10'), async ({ bank }) => {
    await bank.enter('Rafiq'); await bank.go('Cheques');
    await step('Pay cheque 1000001 with 60,000 taka', () => payCheque(bank, '60000'));
    await step('It is paid', () => expect(bank.page.getByText('Paid. Both customers have an alert.')).toBeVisible());
  });

  test('A cheque with a changed amount is refused, and the customer is warned', covers('BANK-T11'), async ({ bank }) => {
    await bank.enter('Rafiq'); await bank.go('Cheques');
    await step('Write 1 taka more than the customer told the bank', () => payCheque(bank, '60001'));
    await step('It is not paid', async () => {
      await expect(bank.page.getByRole('alert').or(bank.page.getByText(/do not match|does not match|not what/i)).first()).toBeVisible();
      await expect(bank.page.getByText('Paid. Both customers have an alert.')).toHaveCount(0);
    });
    await step('Ayesha finds a warning in her alerts', async () => {
      await bank.leave(); await bank.enter('Ayesha');
      await bank.page.getByRole('link', { name: /^Alerts/ }).click();
      await expect(bank.page.getByText('Cheque 1000001 was refused').first()).toBeVisible();
    });
  });

  const largeDeposit = async (bank: Website) => {
    const drawer = bank.page.getByLabel('Cash in the drawer now');
    await drawer.or(bank.page.getByLabel('Account number')).first().waitFor();
    if (await drawer.isVisible()) { await drawer.fill('500000'); await bank.page.getByRole('button', { name: 'Open drawer' }).click(); }
    await bank.page.getByLabel('Account number').fill(ayesha);
    await bank.page.getByRole('button', { name: 'Find', exact: true }).click();
    await bank.page.getByLabel('Amount in taka').fill('150000');
    await bank.page.getByLabel('Note (optional)').fill('Robot deposit');
    await bank.page.getByRole('button', { name: 'Take the deposit' }).click();
    await expect(bank.page.getByRole('row').filter({ hasText: '1,50,000' }).first()).toContainText('Pending');
  };
  test('Large cash waits until the manager approves it', covers('BANK-T16'), async ({ bank }) => {
    await bank.enter('Rafiq');
    await step('The teller takes in 1,50,000 taka', () => largeDeposit(bank));
    await step('The manager approves it', async () => {
      await bank.leave(); await bank.enter('Nusrat'); await bank.go('Approvals');
      await bank.page.getByRole('row').filter({ hasText: 'Robot deposit' }).getByRole('button', { name: 'Approve' }).click();
      await expect(bank.page.getByText('Approved.')).toBeVisible();
      await expect(bank.page.getByRole('row').filter({ hasText: 'Robot deposit' })).toHaveCount(0);
    });
  });

  test('A teller cannot approve their own cash', covers('BANK-T17'), async ({ bank }) => {
    await bank.enter('Rafiq');
    await step('Take in 1,50,000 taka', () => largeDeposit(bank));
    await step('It waits, and the teller has no button and no page to approve it', async () => {
      await expect(bank.page.getByRole('button', { name: 'Approve' })).toHaveCount(0);
      await expect(bank.menu.getByRole('link', { name: 'Approvals' })).toHaveCount(0);
    });
  });

  test('Every menu word changes to Bangla', covers('BANK-T18'), async ({ bank }) => {
    await bank.enter('Ayesha');
    await step('Press বাংলা', () => bank.page.getByRole('button', { name: 'বাংলা' }).click());
    await step('No English letter is left in the menu or the titles', async () => {
      const menu = bank.page.getByRole('navigation');
      for (const link of await menu.getByRole('link').all()) {
        expect(await link.innerText()).not.toMatch(/[a-z]/i);
        await link.click();
        await expect(bank.page.getByRole('heading', { level: 1 })).not.toHaveText(/(?!Ayesha)\b[a-z]{3,}/i); // her name stays as she wrote it
      }
    });
  });

  test('The emergency lock stops money from leaving', covers('BANK-T20'), async ({ bank }) => {
    await bank.enter('Ayesha'); await bank.go('Security');
    await step('Press Lock my account, then say yes', async () => {
      await bank.page.getByRole('button', { name: 'Lock my account' }).click();
      await bank.page.getByRole('button', { name: 'Yes, lock it' }).click();
      await expect(bank.page.getByText('Locked', { exact: true })).toBeVisible();
    });
    await step('Try to send 100 taka. It is refused', async () => {
      await bank.go('Send money'); await fillTransfer(bank, tanvir, '100'); await pin(bank);
      await bank.page.getByRole('button', { name: /^Send/ }).click();
      await expect(bank.page.getByText(/Digital banking is locked/)).toBeVisible();
    });
  });
});
