/**
 * Sends the results of one run to Jonaki, so the release check there counts them.
 *   JONAKI_SERVER=... JONAKI_KEY=... npx tsx robot/send.ts latest 1.1
 * The admin of Jonaki makes the key. On your own computer the demo admin makes one for you.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { demo } from './places';
import type { Run } from './results';

const [id = 'latest', release = '1.1'] = process.argv.slice(2);
const server = process.env.JONAKI_SERVER;
if (!server) throw new Error('JONAKI_SERVER is missing.');
const file = `site/public/runs/${id}/results.json`;
const run: Run = JSON.parse(readFileSync(file, 'utf8'));
const safe = (text: string) => text.replace(/[^\x20-\x7e\n\u0980-\u09ff]/g, ' ').replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!);

async function post(path: string, body: unknown, headers: Record<string, string>) {
  const answer = await fetch(server + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  if (!answer.ok) throw new Error(`Jonaki answered ${answer.status}: ${await answer.text()}`);
  return answer;
}
async function demoKey() {
  if (!/^http:\/\/localhost:/.test(server!)) throw new Error('JONAKI_KEY is missing.');
  const login = await post('/api/auth/login', { email: 'arif@jonaki.demo', password: demo.password }, {});
  const cookie = login.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  return (await (await post('/api/admin/projects/1/token', {}, { Cookie: cookie })).json()).token as string;
}

// Jonaki finds the test case by its number in the name, such as BANK-T5.
const tests = run.tests.filter((t) => t.covers && t.status !== 'skipped');
const xml = `<testsuite name="Nikhut">${tests.map((t) => `<testcase classname="${t.browser}" name="${t.covers} ${safe(t.title)}" time="${t.ms / 1000}">${t.status === 'failed' ? `<failure message="${safe(t.steps.find((s) => !s.ok)?.title ?? 'Failed')}">${safe(t.error ?? '')}</failure>` : ''}</testcase>`).join('')}</testsuite>`;
const key = process.env.JONAKI_KEY ?? await demoKey();
const sent = await (await post('/api/robot/results', { xml, name: `Nikhut: ${run.name}`.slice(0, 100), environment: 'Chrome, robot', release }, { Authorization: `Bearer ${key}` })).json();
writeFileSync(file, JSON.stringify({ ...run, sent: { matched: sent.matched, failed: sent.failed } }));
console.log(`Jonaki saved ${sent.matched} results, ${sent.failed} failed.`);
