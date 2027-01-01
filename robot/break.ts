/**
 * Who tests the tests? This makes a copy of both projects with bugs put in on purpose.
 * Then the robot runs on that copy, and every bug must be found. The real projects are never changed.
 *
 *   npx tsx robot/break.ts ../bank ../jonaki .run/broken          all bugs together
 *   npx tsx robot/break.ts ../bank ../jonaki .run/broken cheque   only one
 */
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { faults } from './faults';

const [bank, jonaki, out, only] = process.argv.slice(2);
const homes = { Bank: bank, Jonaki: jonaki };
rmSync(out, { recursive: true, force: true });
for (const site of ['Bank', 'Jonaki'] as const) {
  const from = path.resolve(homes[site]), to = path.resolve(out, site.toLowerCase());
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true, filter: (f) => !/[\\/](node_modules|dist|\.git|docs)$/.test(f) });
  symlinkSync(path.join(from, 'node_modules'), path.join(to, 'node_modules'));
  for (const f of faults.filter((x) => x.site === site && (!only || x.id === only))) {
    const file = path.join(to, f.file), text = readFileSync(file, 'utf8');
    if (text.split(f.from).length !== 2) throw new Error(`${f.id}: the line to break was not found exactly once in ${f.file}`);
    writeFileSync(file, text.replace(f.from, f.to));
    if (f.also) { const second = path.join(to, f.also.file), body = readFileSync(second, 'utf8'); if (!body.includes(f.also.from)) throw new Error(`${f.id}: ${f.also.file}`); writeFileSync(second, body.replace(f.also.from, f.also.to)); }
  }
  execFileSync('npm', ['run', '--silent', 'build:preview'], { cwd: to, stdio: 'inherit' });
}
console.log(`Ready: ${only ?? `${faults.length} bugs`} in ${out}`);
