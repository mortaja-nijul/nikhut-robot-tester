import { useEffect, useRef, useState } from 'react';
import { clock, count, type Run } from './runs';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const PLAY = 9000; // the whole run is shown again in nine seconds

/** Plays the real run again. Gives back how far it is, in milliseconds of the real run. */
export function usePlay(run: Run) {
  const [now, setNow] = useState(() => (still() ? run.ms : 0));
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (still() && !turn) { setNow(run.ms); return; }
    let frame = 0; const start = performance.now();
    const tick = (at: number) => { const part = Math.min(1, (at - start) / PLAY); setNow(part * run.ms); if (part < 1) frame = requestAnimationFrame(tick); };
    setNow(0); frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, turn]);
  return { now, playing: now < run.ms, again: () => setTurn((n) => n + 1), finish: () => setNow(run.ms) };
}

/** One thread for each robot. A test is woven in at the moment it finished in the real run. */
export function Loom({ run, now, onPick }: { run: Run; now: number; onPick: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1100);
  useEffect(() => { const look = new ResizeObserver(([e]) => setWidth(e.contentRect.width)); look.observe(box.current!); return () => look.disconnect(); }, []);
  const tests = run.tests.filter((t) => t.status !== 'skipped');
  const lanes = Math.max(...tests.map((t) => t.robot)) + 1;
  const narrow = width < 640, left = narrow ? 18 : 68, lane = 46, top = 10, height = top + lanes * lane, x = (ms: number) => left + (ms / run.ms) * (width - left - 14);
  const gap = [30000, 60000, 120000, 300000].find((g) => (g / run.ms) * (width - left) > 48) ?? 600000;
  const marks = Array.from({ length: Math.floor(run.ms / gap) + 1 }, (_, i) => i * gap);
  return (
    <div ref={box} className="loom">
      <svg width={width} height={height + 26} role="img" aria-label={`Timeline of ${tests.length} tests on ${lanes} robots: ${count(run, 'passed')} passed, ${count(run, 'failed')} failed. The same tests are in the list below.`}>
        <defs><pattern id="weave" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M5 1h2v2H5zM3 3h2v2H3zM7 3h2v2H7zM1 5h2v2H1zM9 5h2v2H9zM3 7h2v2H3zM7 7h2v2H7zM5 9h2v2H5z" fill="#6d2857" opacity=".55" /></pattern></defs>
        {marks.map((m) => <g key={m}><path d={`M${x(m)} 4V${height}`} className="warp" /><text x={x(m)} y={height + 18} className="tick">{clock(m)}</text></g>)}
        {Array.from({ length: lanes }, (_, i) => <g key={i}><text x="0" y={top + i * lane + 21} className="name">{narrow ? '' : 'Robot '}{i + 1}</text><path d={`M${left} ${top + i * lane + 16}H${width - 14}`} className="thread" /></g>)}
        {tests.map((t) => {
          const done = t.start + t.ms <= now + 1, running = !done && t.start <= now, a = x(t.start), full = Math.max(3, x(t.start + t.ms) - a - 1.5), y = top + t.robot * lane + 2;
          const w = running ? Math.max(1, x(now) - a) : full;
          return (
            <g key={t.id} className={`bar ${done ? t.status : running ? 'running' : 'waiting'}`} onClick={() => onPick(t.id)}>
              <title>{`${t.site}: ${t.title}`}</title>
              <rect x={a} y={y} width={w} height="28" rx="2" />
              {done && t.status === 'passed' && full > 14 && <rect x={a} y={y} width={w} height="28" rx="2" className="motif" fill="url(#weave)" />}
              {done && t.status === 'failed' && <path d={`M${a + w / 2 - 5} ${y + 9}l10 10m0-10l-10 10`} className="cross" />}
            </g>
          );
        })}
        {now < run.ms && <path d={`M${x(now) - 15} ${height - 4}l9-5h12l9 5-9 5h-12z`} className="shuttle" />}
      </svg>
    </div>
  );
}
