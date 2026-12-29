"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { SORTS, applyEvent, randomArray, runSort } from "@/engines/sorting";

type Shape = "random" | "sorted" | "reversed" | "nearly" | "few";

function makeData(shape: Shape, n: number, seed: number): number[] {
  const base = randomArray(n, seed);
  switch (shape) {
    case "sorted": return base.slice().sort((a, b) => a - b);
    case "reversed": return base.slice().sort((a, b) => b - a);
    case "nearly": {
      const s = base.slice().sort((a, b) => a - b);
      const r = randomArray(Math.max(2, Math.floor(n / 10)) * 2, seed + 7, n);
      for (let i = 0; i + 1 < r.length; i += 2) { const x = (r[i] - 1) % n, y = (r[i + 1] - 1) % n; [s[x], s[y]] = [s[y], s[x]]; }
      return s;
    }
    case "few": return base.map((v) => 1 + (v % 5) * 20);
    default: return base;
  }
}

function parseCustom(text: string): { data?: number[]; error?: string } {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  if (parts.length < 2) return { error: "Enter at least two numbers, separated by commas." };
  if (parts.length > 200) return { error: "Use at most 200 numbers." };
  const data = parts.map(Number);
  if (data.some((x) => !Number.isInteger(x) || x < 0 || x > 9999)) return { error: "Use whole numbers from 0 to 9999." };
  return { data };
}

export function SortingLab({ initial = "quick-sort", fixed = false }: { initial?: string; fixed?: boolean }) {
  const [algo, setAlgo] = useState(initial);
  const [shape, setShape] = useState<Shape>("random");
  const [n, setN] = useState(24);
  const [seed, setSeed] = useState(1);
  const [custom, setCustom] = useState("");
  const [customError, setCustomError] = useState("");
  const [data, setData] = useState<number[]>(() => makeData("random", 24, 1));
  const [rawCursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(40); // events per second
  const acc = useRef(0);

  const run = useMemo(() => runSort(algo, data), [algo, data]);
  const total = run.events.length;
  const cursor = Math.min(rawCursor, total); // a new algorithm can have fewer steps than the old position
  const info = SORTS.find((s) => s.id === algo)!;

  // regenerate the dataset
  const regenerate = (s: Shape = shape, size = n, sd = seed) => { setData(makeData(s, size, sd)); setCursor(0); setPlaying(false); setCustomError(""); };

  useEffect(() => { setCursor(0); setPlaying(false); }, [algo]);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      acc.current += speed * 0.04;
      const step = Math.floor(acc.current);
      if (step > 0) { acc.current -= step; setCursor((c) => Math.min(total, c + step)); }
    }, 40);
    return () => clearInterval(id);
  }, [playing, speed, total]);
  useEffect(() => { if (cursor >= total) setPlaying(false); }, [cursor, total]);

  const frame = useMemo(() => { const a = data.slice(); for (let k = 0; k < cursor; k++) applyEvent(a, run.events[k]); return a; }, [data, run, cursor]);
  const last = cursor > 0 ? run.events[cursor - 1] : null;
  const done = cursor >= total;
  const soFar = useMemo(() => { let c = 0, s = 0; for (let k = 0; k < cursor; k++) { const e = run.events[k]; if (e.t === "cmp") c++; else if (e.t === "swap") s++; } return { c, s }; }, [run, cursor]);

  const max = Math.max(...data, 1);
  const W = 640, H = 180, bw = W / frame.length;
  const hl = (i: number) => (last && (last.t === "set" ? last.i === i : last.i === i || last.j === i) ? last.t : null);

  const status = !last ? "Ready. Press play or step." : done ? `Done in ${total} recorded operations.` : last.t === "cmp" ? `Step ${cursor} of ${total}: compared positions ${last.i} and ${last.j}.` : last.t === "swap" ? `Step ${cursor} of ${total}: swapped positions ${last.i} and ${last.j}.` : `Step ${cursor} of ${total}: wrote ${last.v} to position ${last.i}.`;

  // compare every algorithm on the same data
  const [table, setTable] = useState<null | { id: string; name: string; r: ReturnType<typeof runSort> }[]>(null);
  const compareAll = () => {
    setTable(SORTS.map((s) => {
      // time without recording events; repeat so tiny runs are measurable
      const reps = 30;
      const t0 = performance.now();
      for (let k = 0; k < reps; k++) runSort(s.id, data, false);
      const ms = (performance.now() - t0) / reps;
      return { id: s.id, name: s.name, r: { ...runSort(s.id, data, false), ms } };
    }));
  };
  useEffect(() => setTable(null), [data]);
  const best = (f: (r: ReturnType<typeof runSort>) => number) => (table ? Math.min(...table.map((t) => f(t.r))) : 0);

  return (
    <div className="lab" data-hue="cyan">
      <h3>{fixed ? `Run ${info.name}` : "Sorting laboratory"}</h3>
      <div className="row">
        {!fixed && (
          <label className="field">Algorithm
            <select value={algo} onChange={(e) => setAlgo(e.target.value)}>{SORTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          </label>
        )}
        <label className="field">Data shape
          <select value={shape} onChange={(e) => { const s = e.target.value as Shape; setShape(s); regenerate(s); }}>
            <option value="random">Random</option><option value="sorted">Already sorted</option><option value="reversed">Reversed</option><option value="nearly">Nearly sorted</option><option value="few">Few distinct values</option>
          </select>
        </label>
        <label className="field">Size: {n}
          <input type="range" min={4} max={120} value={n} onChange={(e) => { const v = +e.target.value; setN(v); regenerate(shape, v); }} />
        </label>
        <button className="btn" type="button" onClick={() => { const s = seed + 1; setSeed(s); regenerate(shape, n, s); }}>New random data</button>
      </div>
      <div className="row">
        <label className="field" style={{ flex: "1 1 280px" }}>Or enter your own numbers (0 to 9999)
          <input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="5, 3, 9, 1, 7, 3" aria-invalid={customError ? true : undefined} />
        </label>
        <button className="btn" type="button" onClick={() => { const p = parseCustom(custom); if (p.data) { setData(p.data); setN(p.data.length); setCursor(0); setPlaying(false); setCustomError(""); } else setCustomError(p.error!); }}>Use these numbers</button>
      </div>
      {customError && <p className="err" role="alert">{customError}</p>}

      <svg className="vis" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Bar chart of ${frame.length} values. ${status}`}>
        {frame.map((v, i) => {
          const h = (v / max) * (H - 12);
          const kind = hl(i);
          const fill = done ? "var(--green)" : kind === "swap" ? "var(--red)" : kind === "cmp" ? "var(--amber)" : kind === "set" ? "var(--violet)" : "var(--cyan)";
          const mark = done ? {} : kind === "swap" ? { stroke: "var(--ink)", strokeWidth: 3 } : kind === "cmp" ? { stroke: "var(--ink)", strokeWidth: 2.5, strokeDasharray: "5 3" } : kind === "set" ? { stroke: "var(--ink)", strokeWidth: 2.5, strokeDasharray: "1.5 3" } : {};
          return <rect key={i} x={i * bw + (bw > 4 ? 1 : 0)} y={H - h} width={Math.max(bw - (bw > 4 ? 2 : 0), 1)} height={h} fill={fill} {...mark} />;
        })}
        {frame.length <= 40 && frame.map((v, i) => <text key={i} x={i * bw + bw / 2} y={H - 3} textAnchor="middle" fontSize={bw > 22 ? 11 : 8} fill="var(--bg)" fontWeight="700">{bw > 14 ? v : ""}</text>)}
      </svg>
      <p className="note" role="status" aria-live="polite" style={{ marginTop: 8 }}>{status} <span aria-hidden="true">Amber with a dashed outline = compared, red with a solid outline = swapped, violet with a dotted outline = written, green = sorted.</span></p>
      <details><summary style={{ cursor: "pointer", minHeight: 44, display: "flex", alignItems: "center" }}>Show the current values as text</summary><p className="mono" style={{ overflowWrap: "anywhere" }}>{frame.join(", ")}{done ? " (sorted)" : ""}</p></details>

      <div className="row">
        <button className="btn" type="button" data-primary="true" onClick={() => { if (done) setCursor(0); setPlaying(!playing); }}>{playing ? "Pause" : done ? "Replay" : "Play"}</button>
        <button className="btn" type="button" onClick={() => { setPlaying(false); setCursor((c) => Math.max(0, c - 1)); }} disabled={cursor === 0}>Step back</button>
        <button className="btn" type="button" onClick={() => { setPlaying(false); setCursor((c) => Math.min(total, c + 1)); }} disabled={done}>Step</button>
        <button className="btn" type="button" onClick={() => { setPlaying(false); setCursor(total); }} disabled={done}>Finish</button>
        <button className="btn" type="button" onClick={() => { setPlaying(false); setCursor(0); }} disabled={cursor === 0}>Reset</button>
        <label className="field">Speed: {speed} steps per second
          <input type="range" min={2} max={400} value={speed} onChange={(e) => setSpeed(+e.target.value)} />
        </label>
        <label className="field" style={{ flex: "1 1 200px" }}>Position
          <input type="range" min={0} max={total} value={cursor} onChange={(e) => { setPlaying(false); setCursor(+e.target.value); }} aria-valuetext={`step ${cursor} of ${total}`} />
        </label>
      </div>

      <div className="stats" aria-label="Counters for this run">
        <div className="stat"><b>{soFar.c}</b><span>comparisons so far (of {run.comparisons})</span></div>
        <div className="stat"><b>{soFar.s}</b><span>swaps so far (of {run.swaps})</span></div>
        <div className="stat"><b>{run.reads}</b><span>array reads (whole run)</span></div>
        <div className="stat"><b>{run.writes}</b><span>array writes (whole run)</span></div>
        <div className="stat"><b>{run.extra}</b><span>extra memory, in elements</span></div>
      </div>
      <p className="note">{info.name}: best {info.best}, average {info.average}, worst {info.worst}, space {info.space}. {info.stable ? "Stable." : "Not stable."} {info.comparison ? "" : "It never compares two elements, so the comparison count is 0."}</p>

      <h3>Run all eight on this data</h3>
      <div className="row"><button className="btn" type="button" onClick={compareAll}>Compare all algorithms</button><span className="note">{data.length} values · same array for every algorithm</span></div>
      {table && (
        <div className="tablewrap">
          <table className="dtable">
            <caption className="sr">Operation counts for each algorithm on the same data</caption>
            <thead><tr><th scope="col">Algorithm</th><th scope="col" className="n">Comparisons</th><th scope="col" className="n">Swaps</th><th scope="col" className="n">Reads</th><th scope="col" className="n">Writes</th><th scope="col" className="n">Extra memory</th><th scope="col" className="n">Time (ms)</th></tr></thead>
            <tbody>
              {table.map((t) => (
                <tr key={t.id} data-best={t.id === algo}>
                  <th scope="row">{t.name}</th>
                  <td className="n" style={t.r.comparisons === best((r) => r.comparisons) ? { color: "var(--green)" } : undefined}>{t.r.comparisons}</td>
                  <td className="n" style={t.r.swaps === best((r) => r.swaps) ? { color: "var(--green)" } : undefined}>{t.r.swaps}</td>
                  <td className="n">{t.r.reads}</td><td className="n">{t.r.writes}</td><td className="n">{t.r.extra}</td>
                  <td className="n">{t.r.ms < 0.001 ? "<0.001" : t.r.ms.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="note">Green marks the fewest in a column. Counts are exact and repeatable. Times are measured in this browser on this device, averaged over 30 runs, and only indicative: on small arrays they mostly measure the cost of the bookkeeping that records each operation. Compare the counts, not the milliseconds.</p>
        </div>
      )}
    </div>
  );
}
