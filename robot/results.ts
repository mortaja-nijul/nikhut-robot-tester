/** The shape of one saved run. The reporter writes it, and the website and the sender read it. */
export type Step = { title: string; ms: number; ok: boolean };
export type Result = {
  id: string; title: string; site: 'Bank' | 'Jonaki'; kind: 'Roles' | 'Journeys' | 'Servers' | 'Accessibility' | 'Speed' | 'Pictures'; browser: string;
  robot: number; start: number; ms: number; status: 'passed' | 'failed' | 'skipped'; steps: Step[];
  covers?: string; speed: { name: string; ms: number }[]; error?: string; pictures: { kind: 'end' | 'expected' | 'actual' | 'diff'; file: string }[];
};
export type Run = {
  id: string; name: string; where: string; startedAt: string; ms: number; robots: number; tests: Result[];
  sent?: { matched: number; failed: number };
  faults?: { name: string; site: string; where: string; caughtBy: string[] }[];
};
