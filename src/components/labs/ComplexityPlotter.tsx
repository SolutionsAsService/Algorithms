"use client";
import { useMemo, useState } from "react";
import { GROWTH, format } from "@/engines/complexity";
import { Tex } from "../Tex";
import { Plot } from "./Plot";

// One colour per curve, with a dash pattern as a second cue so lines stay distinct without colour.
const STYLE: Record<string, { color: string; dash?: string }> = {
  "1": { color: "var(--ink2)", dash: "2 5" }, logn: { color: "var(--green)" }, n: { color: "var(--cyan)" }, nlogn: { color: "var(--violet)" },
  n2: { color: "var(--amber)", dash: "8 4" }, n3: { color: "var(--pink)", dash: "3 3" }, "2n": { color: "var(--red)", dash: "10 4 2 4" }, nfact: { color: "var(--ink)", dash: "14 5" },
};

export function ComplexityPlotter() {
  const [on, setOn] = useState<Record<string, boolean>>({ logn: true, n: true, nlogn: true, n2: true, "2n": true });
  const [nmax, setNmax] = useState(20);
  const [ops, setOps] = useState(1e9);
  const chosen = GROWTH.filter((g) => on[g.id]);
  const series = chosen.map((g) => ({ name: g.label, color: STYLE[g.id].color, dash: STYLE[g.id].dash, pts: Array.from({ length: 201 }, (_, i) => { const n = 1 + ((nmax - 1) * i) / 200; return [n, g.f(n)] as [number, number]; }) }));
  const cap = Math.max(nmax * 3, 10);
  const ymax = useMemo(() => cap, [cap]);
  const sizes = [10, 20, 50, 100, 1000, 1e6];
  const time = (x: number) => { const s = x / ops; if (!isFinite(s)) return "longer than the universe's age"; if (s < 1e-6) return "under a microsecond"; if (s < 1e-3) return `${(s * 1e6).toFixed(0)} µs`; if (s < 1) return `${(s * 1e3).toFixed(0)} ms`; if (s < 60) return `${s.toFixed(1)} s`; if (s < 3600) return `${(s / 60).toFixed(1)} min`; if (s < 86400) return `${(s / 3600).toFixed(1)} h`; if (s < 3.15e7) return `${(s / 86400).toFixed(1)} days`; if (s < 4.4e17) return `${format(s / 3.15e7)} years`; return "longer than the age of the universe (about 1.4 × 10^10 years)"; };

  return (
    <div className="lab" data-hue="ink">
      <h2 className="lab-h">Growth rates</h2>
      <fieldset style={{ border: "1px solid var(--line)", borderRadius: 8, padding: "8px 12px", margin: "0 0 12px" }}>
        <legend className="note">Curves to draw</legend>
        <div className="seg">{GROWTH.map((g) => <button key={g.id} type="button" className="btn" aria-pressed={!!on[g.id]} onClick={() => setOn({ ...on, [g.id]: !on[g.id] })}><span aria-hidden="true" style={{ display: "inline-block", width: 16, borderTop: `3px ${STYLE[g.id].dash ? "dashed" : "solid"} ${STYLE[g.id].color}`, verticalAlign: "middle", marginRight: 8 }} />{g.label}</button>)}</div>
      </fieldset>
      <label className="field" style={{ maxWidth: 360 }}>Input size n up to {nmax}<input type="range" min={5} max={100} value={nmax} onChange={(e) => setNmax(+e.target.value)} /></label>
      {chosen.length === 0 ? <p className="err" role="alert">Choose at least one curve.</p> : <Plot series={series} xlabel="input size n" ylabel="operations" xmin={1} xmax={nmax} ymin={0} ymax={ymax} label={`Operations against input size for ${chosen.map((c) => c.label).join(", ")}, n from 1 to ${nmax}. The table below lists exact values.`} />}
      <p className="note">The vertical axis is cut at {format(ymax)} so the slow curves stay visible: a curve that leaves the top has already passed it. That is the point of the plot.</p>
      <ul className="plain">{chosen.map((g) => <li key={g.id}><b style={{ color: STYLE[g.id].color }}>{g.label}</b> <Tex tex={g.tex} />: {g.meaning}</li>)}</ul>

      <h3>What it costs in time</h3>
      <label className="field" style={{ maxWidth: 360 }}>Machine speed
        <select value={ops} onChange={(e) => setOps(+e.target.value)}><option value={1e6}>10^6 operations per second</option><option value={1e9}>10^9 operations per second</option><option value={1e12}>10^12 operations per second</option></select></label>
      <div className="tablewrap"><table className="dtable"><caption className="sr">Operations and time for each growth rate at several input sizes</caption>
        <thead><tr><th scope="col">Growth</th>{sizes.map((n) => <th scope="col" className="n" key={n}>n = {n >= 1e6 ? "10^6" : n}</th>)}</tr></thead>
        <tbody>{chosen.map((g) => <tr key={g.id}><th scope="row">{g.label}</th>{sizes.map((n) => { const x = g.f(n); return <td className="n" key={n}>{format(x)}<br /><span className="muted" style={{ fontFamily: "var(--sans)", fontSize: 12 }}>{time(x)}</span></td>; })}</tr>)}</tbody></table></div>
      <p className="note">Operations are counts of abstract steps; real programs differ by constant factors. The shape is what matters: O(2ⁿ) at n = 100 is already hopeless on any machine.</p>
    </div>
  );
}
