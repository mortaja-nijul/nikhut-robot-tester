import { request } from '@playwright/test';
import { expect, step, test, type Website } from '../../robot/kit';
import { limits, places } from '../../robot/places';

const say = (name: string, ms: number) => test.info().annotations.push({ type: 'speed', description: `${name}|${Math.round(ms)}` });
const middle = (list: number[]) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

test.describe.configure({ mode: 'default' }); // one after another, so they do not slow each other down

async function pages(site: Website, first: string, names: string[]) {
  await site.enter(first);
  for (const name of names) {
    await step(`${name} opens in less than ${limits.changePage / 1000} second`, async () => {
      const start = performance.now(); await site.go(name); const ms = performance.now() - start;
      say(name, ms); expect(ms).toBeLessThan(limits.changePage);
    });
  }
}
async function firstPage(site: Website) {
  await step(`The website starts in less than ${limits.firstPage / 1000} seconds`, async () => {
    const start = performance.now(); await site.open(); const ms = performance.now() - start;
    say('First page, with its own database', ms); expect(ms).toBeLessThan(limits.firstPage);
  });
}
async function server(address: string, door: string) {
  const person = await request.newContext({ baseURL: address });
  const times: number[] = [];
  await step('Ask the server 40 times', async () => { for (let i = 0; i < 40; i++) { const start = performance.now(); expect((await person.get(door)).status()).toBe(200); times.push(performance.now() - start); } });
  await step(`The middle answer comes in less than ${limits.server} ms`, async () => { say('Server, middle answer', middle(times)); say('Server, slowest answer', Math.max(...times)); expect(middle(times)).toBeLessThan(limits.server); });
}

test.describe('Bank', () => {
  test('Speed: website', async ({ bank }) => { await firstPage(bank); await pages(bank, 'Ayesha', ['Send money', 'Cards', 'Savings', 'Loans']); });
  test('Speed: server', async () => { test.skip(!places.bankServer, 'Give BANK_SERVER to run this.'); await server(places.bankServer!, '/api/services'); });
});
test.describe('Jonaki', () => {
  test('Speed: website', async ({ jonaki }) => { await firstPage(jonaki); await pages(jonaki, 'Nabila', ['Bugs', 'Coverage', 'Release check', 'Reports']); });
  test('Speed: server', async () => { test.skip(!places.jonakiServer, 'Give JONAKI_SERVER to run this.'); await server(places.jonakiServer!, '/api/demo-logins'); });
});
