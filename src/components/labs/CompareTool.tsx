"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ALGORITHMS } from "@/data/index";
import { categoryById } from "@/data/categories";
import { SORTS, randomArray, runSort } from "@/engines/sorting";

export function CompareTool() {
  const [ids, setIds] = useState<string[]>(["merge-sort", "quick-sort", "bubble-sort"]);
  const [n, setN] = useState(64);
  const pick = ALGORITHMS.filter((a) => ids.includes(a.id));
  const toggle = (id: string) => setIds(ids.includes(id) ? ids.filter((x) => x !== id) : ids.length >= 5 ? ids : [...ids, id]);
  const sorts = pick.filter((a) => SORTS.some((s) => s.id === a.id));
  const data = useMemo(() => randomArray(n, 11), [n]);
  const counts = useMemo(() => sorts.map((a) => ({ a, r: runSort(a.id, data, false) })), [sorts, data]);
  const maxCmp = Math.max(1, ...counts.map((c) => c.r.comparisons));

  return (
    <div className="lab" data-hue="ink">
      <h2 className="lab-h">Choose up to five</h2>
      <fieldset style={{ border: "1px solid var(--line)", borderRadius: 8, padding: "8px 12px", margin: "0 0 12px" }}>
        <legend className="note">Algorithms to compare</legend>
        <div className="seg">{ALGORITHMS.map((a) => <button key={a.id} type="button" className="btn" aria-pressed={ids.includes(a.id)} onClick={() => toggle(a.id)} data-hue={categoryById(a.category).hue}>{a.name.replace(/ \(.*\)$/, "")}</button>)}</div>
      </fieldset>
      {pick.length === 0 ? <p className="err" role="alert">Choose at least one algorithm.</p> : (
        <div className="tablewrap"><table className="dtable"><caption className="sr">Side by side comparison</caption>
          <thead><tr><th scope="col">Property</th>{pick.map((a) => <th scope="col" key={a.id}><Link href={`/algorithms/${a.category}/${a.id}`}>{a.name.replace(/ \(.*\)$/, "")}</Link></th>)}</tr></thead>
          <tbody>
            {([["Category", (a) => categoryById(a.category).name], ["Subcategory", (a) => a.subcategory], ["Difficulty", (a) => a.difficulty], ["Best case", (a) => a.complexity.best], ["Average case", (a) => a.complexity.average], ["Worst case", (a) => a.complexity.worst], ["Space", (a) => a.complexity.space], ["Standards status", (a) => a.status?.value ?? "not applicable"], ["Solves", (a) => a.problem]] as [string, (a: (typeof ALGORITHMS)[number]) => string][]).map(([label, f]) => (
              <tr key={label}><th scope="row">{label}</th>{pick.map((a) => <td key={a.id} className={label.includes("case") || label === "Space" ? "mono" : undefined} style={{ fontSize: label === "Solves" ? 13 : undefined, minWidth: 140 }}>{f(a)}</td>)}</tr>
            ))}
          </tbody></table></div>
      )}
      {sorts.length > 1 && (
        <>
          <h3>Measured: the sorts you chose, on the same {n} random numbers</h3>
          <label className="field" style={{ maxWidth: 320 }}>Array size: {n}<input type="range" min={8} max={256} value={n} onChange={(e) => setN(+e.target.value)} /></label>
          <div className="tablewrap"><table className="dtable"><caption className="sr">Comparisons and swaps measured for each chosen sort</caption>
            <thead><tr><th scope="col">Algorithm</th><th scope="col" className="n">Comparisons</th><th scope="col" className="n">Swaps</th><th scope="col" className="n">Writes</th><th scope="col" style={{ width: "34%" }}>Comparisons, to scale</th></tr></thead>
            <tbody>{counts.map(({ a, r }) => <tr key={a.id}><th scope="row">{a.name}</th><td className="n">{r.comparisons}</td><td className="n">{r.swaps}</td><td className="n">{r.writes}</td><td><span aria-hidden="true" style={{ display: "block", height: 14, width: `${(r.comparisons / maxCmp) * 100}%`, minWidth: 2, background: "var(--cyan)", borderRadius: 3 }} /></td></tr>)}</tbody></table></div>
          <p className="note">Counts are exact and repeatable. Compare them with the formulas above: at n = {n}, n² = {n * n} and n·log₂n ≈ {Math.round(n * Math.log2(n))}.</p>
        </>
      )}
    </div>
  );
}
