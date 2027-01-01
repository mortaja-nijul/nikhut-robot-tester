import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { bankPeople } from '../../robot/people';
import { demo, places } from '../../robot/places';
import { Server } from '../../robot/server';

const step = test.step;
const ayesha = 'customer@demo.bank', tanvir = 'customer2@demo.bank';
/** Addresses of the bank's server and the roles that may open them. Every other role must get 403. */
const doors: Record<string, string[]> = {
  '/api/my/accounts': ['Customer'], '/api/my/transfers': ['Customer'], '/api/my/cards': ['Customer'],
  '/api/staff/drawer': ['Teller'], '/api/staff/cheque-books': ['Teller'],
  '/api/staff/cash/pending': ['Manager'], '/api/staff/drawers': ['Manager'], '/api/staff/kyc': ['Manager'],
  '/api/staff/accounts': ['Manager', 'Auditor'], '/api/staff/reports/summary': ['Manager', 'Auditor'],
  '/api/staff/loans': ['Loan officer', 'Manager', 'Auditor'], '/api/staff/debit-cards': ['Card officer'],
  '/api/staff/customers?search=a': ['Support'], '/api/staff/risk/transfers': ['Risk officer'],
  '/api/staff/ledger/check': ['Auditor'], '/api/staff/audit': ['Auditor', 'Admin'], '/api/staff/users': ['Admin'],
};

test.describe('Bank', () => {
  test.skip(!places.bankServer, 'Give BANK_SERVER to run the server tests.');
  test.describe.configure({ mode: 'default' }); // one after another: they use the same accounts
  let bank: Server;
  test.beforeAll(() => { bank = new Server(places.bankServer!); });
  test.afterAll(() => bank.close());

  const accounts = async (email: string) => (await (await bank.as(email)).get('/api/my/accounts')).json();
  const send = async (email: string, data: object, key: string = randomUUID()) =>
    (await bank.as(email)).post('/api/my/transfers', { data: { note: '', pin: demo.pin, ...data }, headers: { 'Idempotency-Key': key } });

  test('Without a login, every address is closed', async () => {
    const nobody = await bank.nobody();
    for (const door of Object.keys(doors)) expect((await nobody.get(door)).status(), door).toBe(401);
  });

  for (const person of bankPeople) {
    test(`${person.role} can open only the addresses of this role`, async () => {
      const me = await bank.as(person.email);
      const mine = Object.keys(doors).filter((d) => doors[d].includes(person.role)), closed = Object.keys(doors).filter((d) => !doors[d].includes(person.role));
      await step(`${mine.length} addresses open`, async () => { for (const d of mine) expect((await me.get(d)).status(), d).toBe(200); });
      await step(`${closed.length} addresses answer "forbidden"`, async () => { for (const d of closed) expect((await me.get(d)).status(), d).toBe(403); });
    });
  }

  test('The same payment sent twice moves the money once', async () => {
    const [mine] = await accounts(ayesha), [other] = await accounts(tanvir), key = randomUUID();
    const pay = { fromAccountId: mine.id, toAccountNumber: other.account_number, amount: '250' };
    await step('Send the same request two times at the same moment', async () => {
      const [a, b] = await Promise.all([send(ayesha, pay, key), send(ayesha, pay, key)]);
      expect([a.status(), b.status()]).toEqual([201, 201]);
      expect((await a.json()).reference).toBe((await b.json()).reference);
    });
    await step('Only 250 taka is gone', async () => expect((await accounts(ayesha))[0].balance).toBe(mine.balance - 250_00));
  });

  test('Two payments at the same moment cannot spend the same money', async () => {
    const [mine] = await accounts(tanvir), [other] = await accounts(ayesha);
    const most = Math.min(Math.floor((mine.balance / 100) * 0.6), 100_000); // one transfer can be up to 1,00,000
    expect(most * 200, 'Both payments together must cost more than the balance').toBeGreaterThan(mine.balance);
    await step('Send more than half of the balance two times, as two different payments', async () => {
      const answers = await Promise.all([1, 2].map(() => send(tanvir, { fromAccountId: mine.id, toAccountNumber: other.account_number, amount: String(most) })));
      expect(answers.map((a) => a.status()).sort()).toEqual([201, 422]);
    });
    await step('The balance is not below zero', async () => expect((await accounts(tanvir))[0].balance).toBe(mine.balance - most * 100));
  });

  test('A wrong PIN moves nothing', async () => {
    const [mine] = await accounts(ayesha), [other] = await accounts(tanvir);
    const answer = await send(ayesha, { fromAccountId: mine.id, toAccountNumber: other.account_number, amount: '100', pin: '00000' });
    expect(answer.ok()).toBe(false);
    expect((await accounts(ayesha))[0].balance).toBe(mine.balance);
  });

  test('A customer cannot read or use the account of another customer', async () => {
    const [mine] = await accounts(ayesha), [other] = await accounts(tanvir);
    await step('Reading it says "not found"', async () => expect((await (await bank.as(ayesha)).get(`/api/my/accounts/${other.id}/entries`)).status()).toBe(404));
    await step('Sending money from it says "not found"', async () =>
      expect((await send(ayesha, { fromAccountId: other.id, toAccountNumber: mine.account_number, amount: '10' })).status()).toBe(404));
  });

  test('Strange amounts are refused', async () => {
    const [mine] = await accounts(ayesha), [other] = await accounts(tanvir);
    for (const amount of ['-100', '0', '1.999', '1e5', 'abc', '']) {
      await step(`Amount "${amount}"`, async () => expect((await send(ayesha, { fromAccountId: mine.id, toAccountNumber: other.account_number, amount })).status()).toBe(400));
    }
  });

  test('After all of this, the books are still correct', async () => {
    const check = await (await (await bank.as('auditor@demo.bank')).get('/api/staff/ledger/check')).json();
    expect(check).toMatchObject({ ok: true });
  });
});
