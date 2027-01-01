/** Bugs that are put in on purpose, and the tests that must find them. */
export type Fault = { id: string; name: string; site: 'Bank' | 'Jonaki'; file: string; from: string; to: string; also?: { file: string; from: string; to: string }; caughtBy: string[] };
export const faults: Fault[] = [
  { id: 'cheque', name: 'A cheque is paid even if somebody changed the amount', site: 'Bank', file: 'server/services/cheques.ts',
    from: 'const changed = cheque.told_amount !== null &&', to: 'const changed = false &&', caughtBy: ['A cheque with a changed amount is refused, and the customer is warned'] },
  { id: 'teller', name: 'A teller may approve large cash on the server', site: 'Bank', file: 'server/permissions.ts',
    from: "'cash:approve': ['manager']", to: "'cash:approve': ['manager', 'teller']", caughtBy: ['Teller can open only the addresses of this role'] },
  { id: 'grey', name: 'Small text is too light to read', site: 'Bank', file: 'client/src/style.css',
    from: '--ink: #14233f; --muted: #55647f;', to: '--ink: #14233f; --muted: #b4bccb;', caughtBy: ['Accessibility: pages of a customer', 'Pictures: login and send money'] },
  { id: 'own-fix', name: 'A developer can close their own fix', site: 'Jonaki', file: 'server/permissions.ts',
    from: "'bug:check': ['tester', 'qa_lead']", to: "'bug:check': ['tester', 'qa_lead', 'developer']",
    also: { file: 'server/services/bugs.ts', from: "step.from === 'to_check' && bug.fixed_by === user.id", to: 'false' }, caughtBy: ['A developer cannot close their own fix', 'A bug goes from found to fixed through three people'] },
  { id: 'wide', name: 'The Reports page is wider than a phone', site: 'Jonaki', file: 'client/src/pages/Reports.tsx',
    from: '<dl className="grid grid-cols-2 gap-y-4', to: '<dl className="grid min-w-[46rem] grid-cols-2 gap-y-4', caughtBy: ['QA lead can open every page of their own, and no other'] },
  { id: 'slow', name: 'The Coverage page needs two seconds', site: 'Jonaki', file: 'server/routes/projects.ts',
    from: 'res.json(await coverage(pool, project.id, release.id));', to: 'await new Promise((done) => setTimeout(done, 2000)); res.json(await coverage(pool, project.id, release.id));', caughtBy: ['Speed: website'] },
];
