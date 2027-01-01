import { Bug, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Loom, usePlay } from './Loom';
import { Sign, Tests } from './Tests';
import { about, browsers, count, day, kinds, long, runs, type Run } from './runs';

type Which = 'latest' | 'broken';
const fromAddress = (): Which => (location.hash === '#broken' ? 'broken' : 'latest');

function Top({ which, run, now, again, onPick }: { which: Which; run: Run; now: number; again: () => void; onPick: (id: string) => void }) {
  const over = run.tests.filter((t) => t.status !== 'skipped' && t.start + t.ms <= now + 1);
  const good = over.filter((t) => t.status === 'passed').length, bad = over.length - good;
  const total = run.tests.length - count(run, 'skipped');
  return (
    <header className="top">
      <div className="wide">
        <nav aria-label="Runs">
          <span className="brand"><img src="./mark.svg" alt="" width="40" height="40" />Nikhut <span lang="bn">নিখুঁত</span></span>
          <span className="switch"><a href="#latest" aria-current={which === 'latest' ? 'page' : undefined}>Latest run</a><a href="#broken" aria-current={which === 'broken' ? 'page' : undefined}><Bug size={16} aria-hidden />Bugs on purpose</a></span>
        </nav>
        <div className="say">
          <h1>{which === 'latest' ? 'A robot uses my websites, so my visitors meet fewer bugs.' : 'I broke my websites on purpose. The robot had to notice.'}</h1>
          <p className="score"><b className="num">{good}</b> of {total} passed{bad > 0 && <em><b className="num">{bad}</b> failed</em>}</p>
        </div>
        <Loom run={run} now={now} onPick={onPick} />
        <p className="facts"><span>{day(run.startedAt)}</span><span>{run.where}</span><span>{long(run.ms).replace(/^(\d+)\.\d s$/, (_, s) => `${Math.floor(s / 60)} min ${s % 60} s`)} in real time</span><button type="button" onClick={again}><RotateCcw size={15} aria-hidden />Play again</button></p>
      </div>
      <div className="border" aria-hidden />
    </header>
  );
}

function Kinds({ run }: { run: Run }) {
  return (
    <section aria-labelledby="kinds">
      <h2 id="kinds">What the robot checks</h2>
      <table className="kinds"><thead><tr><th>Kind</th><th>In simple words</th><th>Passed</th></tr></thead><tbody>{kinds.map((k) => {
        const mine = run.tests.filter((t) => t.kind === k), ok = mine.filter((t) => t.status === 'passed').length;
        return <tr key={k}><th scope="row">{k}</th><td>{about[k]}</td><td className="num"><Sign status={ok === mine.length ? 'passed' : 'failed'} />{ok} of {mine.length}</td></tr>;
      })}</tbody></table>
      <ul className="notes">
        {run.sent && <li>{run.sent.matched} results were sent to Jonaki, my bug tracker, where they count in its release check.</li>}
        <li>This run used {browsers(run)} in computer size, and Chrome in phone size.</li>
        <li>The robot starts again every night, and this page shows its newest results.</li>
      </ul>
    </section>
  );
}

function Faults({ run, onPick }: { run: Run; onPick: (id: string) => void }) {
  const list = (run.faults ?? []).map((f) => ({ ...f, by: run.tests.filter((t) => t.status === 'failed' && t.site === f.site && f.caughtBy.includes(t.title)) }));
  const found = list.filter((f) => f.by.length).length;
  return (
    <section aria-labelledby="faults">
      <h2 id="faults">{found} of {list.length} bugs were found</h2>
      <p className="lead">A test that never fails proves nothing. So I made a copy of both websites, put {list.length} bugs in it, and let the robot search.</p>
      <ol className="faults">{list.map((f) => (
        <li key={f.name}><Sign status={f.by.length ? 'passed' : 'failed'} /><div><h3>{f.name}</h3><p className="soft">{f.site}, in {f.where}</p>
          {f.by.length ? <ul>{f.by.map((t) => <li key={t.id}><button type="button" onClick={() => onPick(t.id)}>{t.title}{t.browser === 'Phone' ? ' (phone)' : ''}</button></li>)}</ul> : <p>No test found it.</p>}</div></li>
      ))}</ol>
    </section>
  );
}

function Speed({ run }: { run: Run }) {
  const rows = run.tests.filter((t) => t.speed.length).flatMap((t) => t.speed.map((s) => ({ ...s, site: t.site })));
  const pages = rows.filter((r) => !/^(First|Server)/.test(r.name)), most = Math.max(...pages.map((p) => p.ms));
  const others = rows.filter((r) => /^(First|Server)/.test(r.name));
  if (!rows.length) return null;
  return (
    <section aria-labelledby="speed">
      <h2 id="speed">How fast it is</h2>
      <p className="lead">From the click until the data is on the page. The limit is one second.</p>
      <div className="speed">
        {(['Bank', 'Jonaki'] as const).map((site) => <div key={site}><h3>{site}</h3>
          <dl className="bars">{pages.filter((p) => p.site === site).map((p) => <div key={p.name} className={p.ms > 1000 ? 'late' : ''}><dt>{p.name}</dt><dd><span style={{ width: `${Math.max(2, (p.ms / Math.max(most, 1)) * 100)}%` }} /><b className="num">{long(p.ms)}</b></dd></div>)}</dl>
          <dl className="plain">{others.filter((p) => p.site === site).map((p) => <div key={p.name}><dt>{p.name}</dt><dd className="num">{long(p.ms)}</dd></div>)}</dl>
        </div>)}
      </div>
    </section>
  );
}

export function App() {
  const [which, setWhich] = useState<Which>(fromAddress);
  const [picked, setPicked] = useState<string | null>(null);
  const run = runs[which], play = usePlay(run);
  useEffect(() => { const change = () => { setWhich(fromAddress()); setPicked(null); scrollTo(0, 0); }; addEventListener('hashchange', change); return () => removeEventListener('hashchange', change); }, []);
  const pick = (id: string | null) => { if (id) play.finish(); setPicked(id); };
  return (
    <>
      <Top which={which} run={run} now={play.now} again={() => { setPicked(null); play.again(); }} onPick={pick} />
      <main className="wide">
        {which === 'broken' && <Faults run={run} onPick={pick} />}
        <Tests run={run} now={play.now} picked={picked} onPick={pick} />
        {which === 'latest' && <Kinds run={run} />}
        <Speed run={run} />
      </main>
      <footer><div className="wide"><p>The bank, its money and every person here are made up.</p><p>Designed and built by <a href="https://github.com/mortaja-nijul" target="_blank" rel="noreferrer">Mortaja Nijul</a>. <a href="https://github.com/mortaja-nijul/nikhut-robot-tester" target="_blank" rel="noreferrer">See the code</a></p></div></footer>
    </>
  );
}
