import { expect, request, type APIRequestContext } from '@playwright/test';
import { demo } from './places';

/** Talks to a server directly, without any page in between. Each person logs in once and keeps the same session. */
export class Server {
  private readonly open = new Map<string, Promise<APIRequestContext>>();
  constructor(readonly address: string) {}
  as(email: string) {
    if (!this.open.has(email)) this.open.set(email, this.login(email));
    return this.open.get(email)!;
  }
  nobody() { return request.newContext({ baseURL: this.address }); }
  private async login(email: string) {
    const person = await this.nobody();
    const answer = await person.post('/api/auth/login', { data: { email, password: demo.password } });
    expect(answer.status(), `${email} can log in`).toBe(200);
    return person;
  }
  async close() { for (const p of this.open.values()) await (await p).dispose(); }
}
