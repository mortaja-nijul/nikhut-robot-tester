import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { FullConfig, Reporter, Suite, TestCase, TestResult, TestStep } from '@playwright/test/reporter';
import sharp from 'sharp';
import { faults } from './faults';
import type { Result, Run, Step } from './results';

const kinds: Record<string, Result['kind']> = { roles: 'Roles', accessibility: 'Accessibility', speed: 'Speed', pictures: 'Pictures' };
const clean = (text = '') => text.replace(/\u001b\[[0-9;]*m/g, '').trim();
const short = (error?: { message?: string }) => clean(error?.message).split('\n').filter((l) => l.trim() && !/^\s*(Call log|- |\d+ ×|Timeout)/.test(l)).slice(0, 14).join('\n').slice(0, 900);

/** Writes one file that the results website can read, with a small picture of every test. */
export default class Results implements Reporter {
  private tests: Result[] = [];
  private work: Promise<unknown>[] = [];
  private start = 0;
  private workers = 1;
  private readonly id = process.env.RUN_ID ?? 'latest';
  private readonly folder = path.resolve('site/public/runs', this.id);

  onBegin(config: FullConfig, _suite: Suite) {
    this.start = Date.now(); this.workers = config.workers;
    rmSync(this.folder, { recursive: true, force: true }); mkdirSync(this.folder, { recursive: true });
  }
  onTestEnd(test: TestCase, result: TestResult) {
    const file = path.basename(test.location.file, '.spec.ts'), browser = test.parent.project()!.name;
    const id = `t${this.tests.length + 1}`;
    const steps: Step[] = [];
    const walk = (list: TestStep[]) => { for (const s of list) s.category === 'test.step' ? steps.push({ title: s.title, ms: s.duration, ok: !s.error }) : walk(s.steps); };
    walk(result.steps);
    const notes = (type: string) => [...test.annotations, ...result.annotations].filter((a, i, all) => a.type === type && all.findIndex((b) => b.type === a.type && b.description === a.description) === i).map((a) => a.description!);
    const item: Result = {
      id, title: test.title, site: test.parent.title as Result['site'], kind: browser === 'Servers' ? 'Servers' : kinds[file] ?? 'Journeys', browser,
      robot: result.parallelIndex, start: result.startTime.getTime() - this.start, ms: result.duration,
      status: result.status === 'passed' ? 'passed' : result.status === 'skipped' ? 'skipped' : 'failed', steps,
      covers: notes('jonaki')[0], speed: notes('speed').map((n) => { const [name, ms] = n.split('|'); return { name, ms: Number(ms) }; }),
      error: result.error ? short(result.error) : undefined, pictures: [],
    };
    for (const a of result.attachments) {
      if (a.contentType !== 'image/png' || !a.path) continue;
      const kind = /-(expected|actual|diff)\.png$/.exec(a.name)?.[1] ?? 'end';
      const name = `${id}-${kind}.webp`;
      if (item.pictures.some((p) => p.file === name)) continue;
      item.pictures.push({ kind: kind as 'end', file: name });
      this.work.push(sharp(a.path).resize({ width: browser === 'Phone' ? 390 : 1100, withoutEnlargement: true }).webp({ quality: 72 }).toFile(path.join(this.folder, name)));
    }
    this.tests.push(item);
  }
  async onEnd() {
    await Promise.all(this.work);
    const run: Run = { id: this.id, name: process.env.RUN_NAME ?? 'Latest run', where: process.env.RUN_WHERE ?? 'Live websites', startedAt: new Date(this.start).toISOString(), ms: Date.now() - this.start, robots: this.workers, tests: this.tests,
      faults: process.env.RUN_FAULTS ? faults.map(({ name, site, file, caughtBy }) => ({ name, site, where: file, caughtBy })) : undefined };
    writeFileSync(path.join(this.folder, 'results.json'), JSON.stringify(run));
  }
}
