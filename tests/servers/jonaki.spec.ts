import { expect, test } from '@playwright/test';
import { jonakiPeople } from '../../robot/people';
import { places } from '../../robot/places';
import { Server } from '../../robot/server';

const step = test.step;
const [admin, manager, lead, tester, developer, client] = jonakiPeople.map((p) => p.email);
const team = ['Project manager', 'QA lead', 'Tester', 'Developer'];
/** Addresses of Jonaki's server and the roles that may open them. Every other role must get 403. */
const doors: Record<string, string[]> = {
  '/api/projects/1/bugs': team, '/api/projects/1/cases': team, '/api/projects/1/runs': team, '/api/projects/1/releases': team, '/api/projects/1/needs': team,
  '/api/projects/1/my-bugs': [...team, 'Client'], '/api/projects/1/progress': ['Project manager', 'Client'],
  '/api/projects/1/report': ['Project manager', 'QA lead'], '/api/projects/1/bugs.csv': ['Project manager', 'QA lead'],
  '/api/admin/people': ['Admin'], '/api/admin/projects': ['Admin'], '/api/admin/history': ['Admin'],
};

test.describe('Jonaki', () => {
  test.skip(!places.jonakiServer, 'Give JONAKI_SERVER to run the server tests.');
  test.describe.configure({ mode: 'default' });
  let jonaki: Server;
  test.beforeAll(() => { jonaki = new Server(places.jonakiServer!); });
  test.afterAll(() => jonaki.close());

  const report = async (email: string, title: string) => {
    const answer = await (await jonaki.as(email)).post('/api/projects/1/bugs', { data: { title, steps: '1. Open the page', expected: 'It works', actual: 'It does not', environment: 'Robot', area: 'Login', severity: 'low' } });
    expect(answer.status()).toBe(201);
    return (await answer.json()).id as number;
  };
  const read = async (email: string, id: number) => (await (await jonaki.as(email)).get(`/api/bugs/${id}`)).json();
  const move = async (email: string, id: number, data: object, version?: number) =>
    (await jonaki.as(email)).post(`/api/bugs/${id}/move`, { data: { note: '', version: version ?? (await read(email, id)).version, ...data } });

  test('Without a login, every address is closed', async () => {
    const nobody = await jonaki.nobody();
    for (const door of Object.keys(doors)) expect((await nobody.get(door)).status(), door).toBe(401);
  });

  for (const person of jonakiPeople) {
    test(`${person.role} can open only the addresses of this role`, async () => {
      const me = await jonaki.as(person.email);
      const mine = Object.keys(doors).filter((d) => doors[d].includes(person.role)), closed = Object.keys(doors).filter((d) => !doors[d].includes(person.role));
      await step(`${mine.length} addresses open`, async () => { for (const d of mine) expect((await me.get(d)).status(), d).toBe(200); });
      await step(`${closed.length} addresses answer "forbidden"`, async () => { for (const d of closed) expect((await me.get(d)).status(), d).toBe(403); });
    });
  }

  test('A developer cannot close their own fix', async () => {
    const id = await report(tester, 'Robot: own fix');
    await step('The bug is confirmed and fixed', async () => {
      expect((await move(lead, id, { to: 'confirmed' })).status()).toBe(200);
      expect((await move(developer, id, { to: 'fixing' })).status()).toBe(200);
      expect((await move(developer, id, { to: 'to_check', note: 'It is changed.' })).status()).toBe(200);
    });
    await step('The developer tries to close it: forbidden', async () => expect((await move(developer, id, { to: 'done', resolution: 'fixed' })).status()).toBe(403));
    await step('The tester can close it', async () => expect((await move(tester, id, { to: 'done', resolution: 'fixed' })).status()).toBe(200));
  });

  test('Two people move the same bug: one wins, the other is told', async () => {
    const id = await report(tester, 'Robot: two people');
    const { version } = await read(lead, id);
    const answers = await Promise.all([move(lead, id, { to: 'confirmed' }, version), move(manager, id, { to: 'confirmed' }, version)]);
    expect(answers.map((a) => a.status()).sort()).toEqual([200, 409]);
  });

  test('A bug cannot jump over a step', async () => {
    const id = await report(tester, 'Robot: jump');
    expect((await move(developer, id, { to: 'to_check', note: 'Trying to jump' })).status()).toBe(400);
  });

  test('A client cannot read a bug of someone else', async () => {
    const id = await report(tester, 'Robot: private');
    expect((await (await jonaki.as(client)).get(`/api/bugs/${id}`)).status()).toBe(404);
  });

  test('Results are refused without the right project key', async () => {
    const nobody = await jonaki.nobody();
    const data = { xml: '<testsuite><testcase name="BANK-T1"/></testsuite>', name: 'Robot', environment: 'Robot', release: '1.1' };
    for (const key of ['', 'Bearer wrong', `Bearer jnk_${'0'.repeat(48)}`]) expect((await nobody.post('/api/robot/results', { data, headers: { Authorization: key } })).status()).toBe(401);
  });

  test('A result file that tries to load other files is refused', async () => {
    const answer = await (await jonaki.as(lead)).post('/api/projects/1/results', { data: { xml: '<!DOCTYPE x [<!ENTITY a SYSTEM "file:///etc/passwd">]><testsuite/>', name: 'Robot', environment: 'Robot', releaseId: 2 } });
    expect(answer.status()).toBe(400);
  });

  test('The admin manages people but cannot open a bug', async () => {
    const id = await report(tester, 'Robot: admin');
    expect((await (await jonaki.as(admin)).get(`/api/bugs/${id}`)).status()).toBe(403);
  });
});
