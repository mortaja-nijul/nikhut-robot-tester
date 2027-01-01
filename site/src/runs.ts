import type { Result, Run } from '../../robot/results';
import broken from '../public/runs/broken/results.json';
import latest from '../public/runs/latest/results.json';

const inOrder = (run: unknown) => { const r = run as Run; return { ...r, tests: [...r.tests].sort((a, b) => a.start - b.start) }; };
export const runs: Record<'latest' | 'broken', Run> = { latest: inOrder(latest), broken: inOrder(broken) };
export type { Result, Run };

export const kinds = ['Journeys', 'Roles', 'Servers', 'Accessibility', 'Speed', 'Pictures'] as const;
export const about: Record<(typeof kinds)[number], string> = {
  Journeys: 'Whole tasks from start to end, such as sending money or fixing a bug',
  Roles: 'Every person opens every page of their menu, on a computer and on a phone',
  Servers: 'Questions sent straight to the server: who may open what, and can it be tricked?',
  Accessibility: 'Can people with weak eyes, a keyboard or a screen reader use it?',
  Speed: 'How long a page and the server need',
  Pictures: 'Does a page still look like its saved picture?',
};
export const count = (run: Run, status: Result['status']) => run.tests.filter((t) => t.status === status).length;
/** 72500 -> "1:12" */
export const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
export const long = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`);
export const day = (iso: string) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Dhaka' });
/** Where the test ran. */
export const place = (t: Result) => (t.browser === 'Servers' || t.title === 'Speed: server' ? 'Server' : t.browser === 'Phone' ? 'Chrome, phone size' : `${t.browser}, computer size`);
/** "Chrome, Firefox and Safari" */
export function browsers(run: Run) {
  const used = ['Chrome', 'Firefox', 'Safari'].filter((b) => run.tests.some((t) => t.browser === b));
  return used.length > 1 ? `${used.slice(0, -1).join(', ')} and ${used.at(-1)}` : used[0];
}
