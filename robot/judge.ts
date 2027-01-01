/** The last word of the nightly run. It fails if a healthy test failed, or if a bug that was put in on purpose was not found. */
import { readFileSync } from 'node:fs';
import type { Run } from './results';

const read = (id: string): Run => JSON.parse(readFileSync(`site/public/runs/${id}/results.json`, 'utf8'));
const latest = read('latest'), broken = read('broken');
const problems = [
  ...latest.tests.filter((t) => t.status === 'failed').map((t) => `Failed: ${t.site}, ${t.browser}: ${t.title}\n  ${t.error?.split('\n').slice(0, 3).join('\n  ')}`),
  ...(broken.faults ?? []).filter((f) => !broken.tests.some((t) => t.status === 'failed' && t.site === f.site && f.caughtBy.includes(t.title))).map((f) => `Not found: ${f.name}`),
];
if (!latest.tests.length || !broken.faults?.length) problems.push('A run is empty.');
console.log(problems.length ? problems.join('\n') : `All ${latest.tests.length} tests passed, and all ${broken.faults!.length} bugs were found.`);
process.exitCode = problems.length ? 1 : 0;
