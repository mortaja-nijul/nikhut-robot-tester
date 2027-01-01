import { Check, ChevronDown, Minus, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { about, clock, count, kinds, long, place, type Result, type Run } from './runs';

const Sign = ({ status, size = 14 }: { status: string; size?: number }) => <span className={`sign ${status}`}>{status === 'passed' ? <Check size={size} strokeWidth={3} aria-hidden /> : status === 'failed' ? <X size={size} strokeWidth={3} aria-hidden /> : <Minus size={size} strokeWidth={3} aria-hidden />}<span className="sr">{status}</span></span>;
const names = { end: 'The page at the end', expected: 'How it should look', actual: 'How it looked', diff: 'What is different' } as const;

function Details({ test, run }: { test: Result; run: Run }) {
  const order = ['diff', 'actual', 'expected', 'end'] as const;
  const shown = test.pictures.length > 1 ? test.pictures.filter((p) => p.kind !== 'end') : test.pictures;
  const pictures = [...shown].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
  return (
    <div className="details">
      <div>
        {test.steps.length > 0 ? <ol className="steps">{test.steps.map((s, i) => <li key={i}><Sign status={s.ok ? 'passed' : 'failed'} size={12} /><span>{s.title}</span><span className="num">{long(s.ms)}</span></li>)}</ol>
          : <p className="soft">This test is one short question to the server, so it has no steps.</p>}
        {test.error && <><h4>What the robot wrote down</h4><pre>{test.error}</pre></>}
        {test.covers && <p className="soft">The same test case in Jonaki: <b>{test.covers}</b></p>}
      </div>
      {pictures.length > 0 && <div className={`pictures ${test.browser === 'Phone' ? 'phone' : ''}`}>{pictures.map((p) => <figure key={p.file}><img src={`./runs/${run.id}/${p.file}`} alt={`${names[p.kind]}: ${test.title}`} loading="lazy" /><figcaption>{names[p.kind]}</figcaption></figure>)}</div>}
    </div>
  );
}

export function Tests({ run, now, picked, onPick }: { run: Run; now: number; picked: string | null; onPick: (id: string | null) => void }) {
  const [kind, setKind] = useState('All'), [site, setSite] = useState('Both'), [bad, setBad] = useState(false);
  const failed = count(run, 'failed');
  const rows = useMemo(() => run.tests.filter((t) => (kind === 'All' || t.kind === kind) && (site === 'Both' || t.site === site) && (!bad || t.status === 'failed')), [run, kind, site, bad]);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => { setBad(false); setKind('All'); setSite('Both'); }, [run]);
  // A test picked on the loom must be in the list, so the choices above the list are cleared first.
  useEffect(() => {
    if (!picked) return;
    if (!rows.some((r) => r.id === picked)) { setKind('All'); setSite('Both'); setBad(false); return; }
    const row = list.current?.querySelector(`[data-id="${picked}"]`), box = row?.getBoundingClientRect();
    if (box && (box.top < 80 || box.top > innerHeight - 200)) row!.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [picked, rows]);
  const choice = (value: string, now: string, set: (v: string) => void, n?: number) => <button key={value} type="button" aria-pressed={value === now} onClick={() => { onPick(null); set(value); }}>{value}{n !== undefined && <span>{n}</span>}</button>;
  return (
    <section aria-labelledby="tests">
      <h2 id="tests">Test after test</h2>
      <p className="lead">{kind === 'All' ? 'In the order the robots started them. Open one to see its steps and its picture.' : `${about[kind as keyof typeof about]}.`}</p>
      <div className="choices">
        <div role="group" aria-label="Kind of test">{choice('All', kind, setKind, run.tests.length)}{kinds.map((k) => choice(k, kind, setKind, run.tests.filter((t) => t.kind === k).length))}</div>
        <div role="group" aria-label="Website">{['Both', 'Bank', 'Jonaki'].map((s) => choice(s, site, setSite))}{failed > 0 && <button type="button" aria-pressed={bad} onClick={() => { onPick(null); setBad(!bad); }} className="bad">Only failed<span>{failed}</span></button>}</div>
      </div>
      {rows.length === 0 && <p className="soft">No test fits these choices.</p>}
      <ol className="tests" ref={list}>{rows.map((t) => {
        const done = t.start + t.ms <= now + 1 || t.status === 'skipped', open = picked === t.id;
        return (
          <li key={t.id} data-id={t.id} className={`${done ? t.status : 'waiting'} ${open ? 'open' : ''}`}>
            <button type="button" aria-expanded={open} onClick={() => onPick(open ? null : t.id)}>
              <span className="at num">{clock(t.start)}</span>
              {done ? <Sign status={t.status} /> : <span className="sign waiting" />}
              <span className="title">{t.title}<small>{t.site}, {place(t)}</small></span>
              <span className="num">{t.status === 'skipped' ? 'not run' : long(t.ms)}</span>
              <ChevronDown size={18} aria-hidden className="arrow" />
            </button>
            {open && <Details test={t} run={run} />}
          </li>
        );
      })}</ol>
    </section>
  );
}
export { Sign };
