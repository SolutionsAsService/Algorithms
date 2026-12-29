"use client";
import { useMemo, useState } from "react";
import { sieveSteps } from "@/engines/number-theory";

export function SieveDemo() {
  const [limit, setLimit] = useState(100);
  const [step, setStep] = useState(0);
  const { primes, crossed } = useMemo(() => sieveSteps(limit), [limit]);
  const total = crossed.length;
  const s = Math.min(step, total);
  const marked = useMemo(() => { const m = new Set<number>(); for (let i = 0; i < s; i++) for (const k of crossed[i].multiples) m.add(k); return m; }, [crossed, s]);
  const current = s > 0 ? crossed[s - 1] : null;
  const cols = limit <= 100 ? 10 : 20;
  const finished = s === total;
  const cell = 34;
  const rows = Math.ceil((limit - 1) / cols);

  return (
    <div className="lab" data-hue="green">
      <h3>Sieve of Eratosthenes</h3>
      <div className="row">
        <label className="field">Limit: {limit}<input type="range" min={20} max={400} step={10} value={limit} onChange={(e) => { setLimit(+e.target.value); setStep(0); }} /></label>
        <button className="btn" type="button" onClick={() => setStep(Math.max(0, s - 1))} disabled={s === 0}>Step back</button>
        <button className="btn" type="button" data-primary="true" onClick={() => setStep(Math.min(total, s + 1))} disabled={finished}>Next prime</button>
        <button className="btn" type="button" onClick={() => setStep(total)} disabled={finished}>Finish</button>
        <button className="btn" type="button" onClick={() => setStep(0)}>Restart</button>
      </div>
      <svg className="vis" viewBox={`0 0 ${cols * cell} ${rows * cell}`} role="img" aria-label={`Numbers 2 to ${limit}. ${finished ? `${primes.length} primes found.` : current ? `Crossed out multiples of ${current.p}.` : "Nothing crossed out yet."}`}>
        {Array.from({ length: limit - 1 }, (_, i) => i + 2).map((k, idx) => {
          const x = (idx % cols) * cell, y = Math.floor(idx / cols) * cell;
          const isCur = current?.multiples.includes(k) || current?.p === k;
          const gone = marked.has(k);
          const prime = finished && !gone;
          return (
            <g key={k}>
              <rect x={x + 2} y={y + 2} width={cell - 4} height={cell - 4} rx={5} fill={prime ? "var(--green)" : isCur ? "var(--amber)" : gone ? "var(--surface2)" : "var(--surface)"} stroke="var(--line)" />
              <text x={x + cell / 2} y={y + cell / 2 + 5} textAnchor="middle" fontSize={cols > 10 ? 11 : 13} fontWeight="700" fill={prime || isCur ? "var(--on-hue)" : gone ? "var(--ink2)" : "var(--ink)"} textDecoration={gone ? "line-through" : undefined}>{k}</text>
            </g>
          );
        })}
      </svg>
      <p role="status" aria-live="polite">
        {finished ? <>Done: <b>{primes.length}</b> primes up to {limit}. The estimate N / ln N gives {Math.round(limit / Math.log(limit))}.</> : current ? <>Crossed out {current.multiples.length} multiples of <b>{current.p}</b>, starting at {current.p}² = {current.p * current.p}.</> : <>Press “Next prime”. The smallest uncrossed number, 2, is prime; its multiples go first.</>}
      </p>
      <p className="note">Amber: the multiples being crossed out now. Struck through: composite. Green: prime. The sieve only needs primes up to √{limit} ≈ {Math.floor(Math.sqrt(limit))}, so it finishes after {total} rounds.</p>
    </div>
  );
}
