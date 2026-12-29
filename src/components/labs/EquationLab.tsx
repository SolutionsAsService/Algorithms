"use client";
import { useMemo, useState } from "react";
import { compile } from "@/engines/expr";
import { toTex } from "@/lib/tex";
import { Tex } from "../Tex";
import { Plot } from "./Plot";

const PRESETS = [
  ["Quadratic", "a*x^2 + b*x + c"], ["Sine wave", "A*sin(w*x + p)"], ["Exponential", "A*exp(k*x)"],
  ["Logistic curve", "L / (1 + exp(-k*(x - x0)))"], ["n log n", "x*log(x)/log(2)"], ["Compound growth", "P*(1 + r)^x"],
] as const;
const DEFAULTS: Record<string, number> = { a: 1, b: 0, c: -2, A: 2, w: 1, p: 0, k: 0.5, L: 10, x0: 0, P: 100, r: 0.05 };

export function EquationLab() {
  const [src, setSrc] = useState<string>(PRESETS[0][1]);
  const [vals, setVals] = useState<Record<string, number>>(DEFAULTS);
  const [xmin, setXmin] = useState(-6), [xmax, setXmax] = useState(6);
  const parsed = useMemo(() => { try { const c = compile(src); return { c, tex: toTex(src), error: "" }; } catch (e) { return { c: null, tex: "", error: (e as Error).message }; } }, [src]);
  const params = parsed.c ? parsed.c.vars.filter((v) => v !== "x" && v !== "pi" && v !== "e") : [];
  const v = (name: string) => vals[name] ?? 1;
  const bad = xmax <= xmin;
  const plot = useMemo(() => {
    if (!parsed.c || bad) return null;
    const pts: [number, number][] = [];
    const N = 400;
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i <= N; i++) {
      const x = xmin + ((xmax - xmin) * i) / N;
      let y = NaN;
      try { y = parsed.c.run({ ...Object.fromEntries(params.map((p) => [p, v(p)])), x }); } catch { y = NaN; }
      if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
      pts.push([x, y]);
    }
    if (!isFinite(lo)) return { pts, lo: -1, hi: 1, empty: true };
    const pad = (hi - lo || 1) * 0.08;
    return { pts, lo: lo - pad, hi: hi + pad, empty: false };
  }, [parsed, vals, xmin, xmax]); // eslint-disable-line react-hooks/exhaustive-deps

  // a few sample values, a small table so the plot has a non-visual equivalent
  const samples = useMemo(() => { if (!parsed.c || bad) return []; return Array.from({ length: 7 }, (_, i) => { const x = xmin + ((xmax - xmin) * i) / 6; let y = NaN; try { y = parsed.c!.run({ ...Object.fromEntries(params.map((p) => [p, v(p)])), x }); } catch {} return { x, y }; }); }, [parsed, vals, xmin, xmax]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="lab" data-hue="green">
      <h3>Equation laboratory</h3>
      <div className="row">
        <div className="seg" role="group" aria-label="Example formulas">{PRESETS.map(([n, f]) => <button key={n} type="button" className="btn" aria-pressed={src === f} onClick={() => setSrc(f)}>{n}</button>)}</div>
      </div>
      <label className="field">Formula in x (use + − * / ^, parentheses and sin cos tan sqrt abs ln log exp; any other letter becomes a slider)
        <input value={src} onChange={(e) => setSrc(e.target.value)} aria-invalid={!!parsed.error || undefined} spellCheck={false} style={{ width: "100%" }} />
      </label>
      {parsed.error ? <p className="err" role="alert">{parsed.error}</p> : <div className="eq" style={{ marginTop: 12 }}><Tex tex={`f(x)=${parsed.tex}`} display /></div>}
      {params.length > 0 && (
        <div className="row">
          {params.map((p) => (
            <label className="field" key={p} style={{ minWidth: 150 }}>{p} = {v(p)}
              <input type="range" min={-10} max={10} step={0.1} value={v(p)} onChange={(e) => setVals({ ...vals, [p]: +e.target.value })} />
            </label>
          ))}
        </div>
      )}
      <div className="row">
        <label className="field">x from<input type="number" value={xmin} onChange={(e) => setXmin(+e.target.value)} style={{ width: 100 }} /></label>
        <label className="field">to<input type="number" value={xmax} onChange={(e) => setXmax(+e.target.value)} style={{ width: 100 }} aria-invalid={bad || undefined} /></label>
      </div>
      {bad && <p className="err" role="alert">The upper end must be larger than the lower end.</p>}
      {plot && !plot.empty && <Plot series={[{ name: "f(x)", color: "var(--green)", pts: plot.pts }]} xlabel="x" ylabel="f(x)" xmin={xmin} xmax={xmax} ymin={plot.lo} ymax={plot.hi} label={`Plot of f(x) = ${src} for x from ${xmin} to ${xmax}. Values are listed in the table below.`} />}
      {plot?.empty && <p className="err">The formula has no real value anywhere in this range.</p>}
      {samples.length > 0 && (
        <div className="tablewrap"><table className="dtable"><caption className="sr">Sample values of the formula</caption>
          <thead><tr><th scope="col" className="n">x</th>{samples.map((s, i) => <td key={i} className="n">{+s.x.toPrecision(4)}</td>)}</tr></thead>
          <tbody><tr><th scope="row" className="n">f(x)</th>{samples.map((s, i) => <td key={i} className="n">{isFinite(s.y) ? +s.y.toPrecision(5) : "undefined"}</td>)}</tr></tbody></table></div>
      )}
      <p className="note">Typed text, not drawn: a formula the evaluator does not understand is reported, never guessed. Multiplication needs an explicit * between two letters; a number next to a letter (2x) is read as 2·x.</p>
    </div>
  );
}
