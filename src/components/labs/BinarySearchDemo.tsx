"use client";
import { useMemo, useState } from "react";
import { binarySearchTrace } from "@/engines/searching";
import { randomArray } from "@/engines/sorting";

export function BinarySearchDemo() {
  const [size, setSize] = useState(32);
  const [seed, setSeed] = useState(3);
  const [targetText, setTargetText] = useState("");
  const arr = useMemo(() => Array.from(new Set(randomArray(size * 2, seed, 400))).sort((a, b) => a - b).slice(0, size), [size, seed]);
  const target = targetText === "" ? arr[Math.floor(arr.length * 0.7)] : Number(targetText);
  const valid = Number.isInteger(target);
  const trace = useMemo(() => binarySearchTrace(arr, valid ? target : -1), [arr, target, valid]);
  const [step, setStep] = useState(0);
  const s = Math.min(step, trace.steps.length - 1);
  const cur = trace.steps[s];
  const linear = valid ? (arr.indexOf(target) >= 0 ? arr.indexOf(target) + 1 : arr.length) : 0;
  const W = 640, cell = Math.min(40, W / arr.length), H = 120;

  return (
    <div className="lab" data-hue="cyan">
      <h3>Binary search on a sorted array</h3>
      <div className="row">
        <label className="field">Array size: {size}<input type="range" min={4} max={64} value={size} onChange={(e) => { setSize(+e.target.value); setStep(0); }} /></label>
        <label className="field">Target (leave empty for an item in the array)
          <input inputMode="numeric" value={targetText} onChange={(e) => { setTargetText(e.target.value); setStep(0); }} placeholder={String(valid ? target : "")} aria-invalid={!valid} />
        </label>
        <button className="btn" type="button" onClick={() => { setSeed(seed + 1); setStep(0); }}>New array</button>
      </div>
      {!valid && <p className="err" role="alert">Enter a whole number.</p>}
      <svg className="vis" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Sorted array of ${arr.length} values. Searching for ${target}. Step ${s + 1} of ${trace.steps.length}: the range is positions ${cur.lo} to ${cur.hi}, the middle is position ${cur.mid} with value ${cur.value}.`}>
        {arr.map((v, i) => {
          const inRange = i >= cur.lo && i <= cur.hi;
          const isMid = i === cur.mid;
          const fill = isMid ? (cur.outcome === "found" ? "var(--green)" : "var(--amber)") : inRange ? "var(--cyan)" : "var(--line)";
          return <g key={i}><rect x={i * cell + 1} y={30} width={cell - 2} height={50} fill={fill} rx={3} />{cell >= 18 && <text x={i * cell + cell / 2} y={60} textAnchor="middle" fontSize={cell >= 30 ? 12 : 9} fontWeight="700" fill="var(--bg)">{v}</text>}</g>;
        })}
        <text x={cur.lo * cell + cell / 2} y={22} textAnchor="middle" fontSize="12" fill="var(--ink)" fontWeight="700">lo</text>
        <text x={cur.hi * cell + cell / 2} y={22} textAnchor="middle" fontSize="12" fill="var(--ink)" fontWeight="700" dy={0}>hi</text>
        <text x={cur.mid * cell + cell / 2} y={102} textAnchor="middle" fontSize="12" fill="var(--amber)" fontWeight="700">mid</text>
      </svg>
      <p role="status" aria-live="polite">
        Step {s + 1} of {trace.steps.length}: range {cur.lo}…{cur.hi}, middle at {cur.mid} holds <b className="mono">{cur.value}</b>.{" "}
        {cur.outcome === "found" ? <span className="ok">Found {target} at position {cur.mid}.</span> : cur.outcome === "go-right" ? `${cur.value} < ${target}: discard the left half.` : `${cur.value} > ${target}: discard the right half.`}
        {s === trace.steps.length - 1 && cur.outcome !== "found" && <span className="err"> The range is now empty: {target} is not in the array.</span>}
      </p>
      <div className="row">
        <button className="btn" type="button" onClick={() => setStep(Math.max(0, s - 1))} disabled={s === 0}>Step back</button>
        <button className="btn" type="button" data-primary="true" onClick={() => setStep(Math.min(trace.steps.length - 1, s + 1))} disabled={s >= trace.steps.length - 1}>Step</button>
        <button className="btn" type="button" onClick={() => setStep(0)}>Restart</button>
      </div>
      <p className="note">Binary search took {trace.steps.length} probes; a linear scan would take {linear}. The bound is ⌊log₂ {arr.length}⌋ + 1 = {Math.floor(Math.log2(arr.length)) + 1}.</p>
    </div>
  );
}
