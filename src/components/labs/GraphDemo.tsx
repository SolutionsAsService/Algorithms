"use client";
import { useMemo, useState } from "react";
import { SAMPLE_GRAPH, bfsTrace, dijkstraTrace, pathTo, type Graph } from "@/engines/graph";

export function GraphDemo({ alg }: { alg: "bfs" | "dijkstra" }) {
  const [weights, setWeights] = useState(SAMPLE_GRAPH.edges.map((e) => e.w));
  const [start, setStart] = useState(0);
  const [target, setTarget] = useState(6);
  const [step, setStep] = useState(0);
  const graph: Graph = useMemo(() => ({ nodes: SAMPLE_GRAPH.nodes, edges: SAMPLE_GRAPH.edges.map((e, i) => ({ ...e, w: weights[i] })) }), [weights]);
  const bfs = useMemo(() => bfsTrace(graph, start), [graph, start]);
  const dj = useMemo(() => dijkstraTrace(graph, start), [graph, start]);
  const steps = alg === "bfs" ? bfs.steps.length : dj.steps.length;
  const s = Math.min(step, steps - 1);
  const label = (i: number) => graph.nodes[i].label;
  const path = alg === "dijkstra" && dj.dist[target] !== Infinity ? pathTo(dj.prev, target) : [];
  const finished = s === steps - 1;
  const onPath = (a: number, b: number) => finished && path.some((p, i) => i < path.length - 1 && ((p === a && path[i + 1] === b) || (p === b && path[i + 1] === a)));
  const bs = alg === "bfs" ? bfs.steps[s] : null;
  const ds = alg === "dijkstra" ? dj.steps[s] : null;
  const state = (i: number) => {
    if (bs) return bs.current === i ? "current" : bs.queue.includes(i) ? "queued" : bs.seen[i] ? "seen" : "none";
    if (ds) return ds.current === i ? "current" : ds.done[i] ? "done" : ds.dist[i] !== Infinity ? "queued" : "none";
    return "none";
  };
  const fill = { current: "var(--amber)", queued: "var(--cyan)", seen: "var(--violet)", done: "var(--green)", none: "var(--surface2)" } as const;

  return (
    <div className="lab" data-hue="cyan">
      <h3>{alg === "bfs" ? "Breadth-first search" : "Dijkstra's algorithm"} on an editable graph</h3>
      <div className="row">
        <label className="field">Start node<select value={start} onChange={(e) => { setStart(+e.target.value); setStep(0); }}>{graph.nodes.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}</select></label>
        {alg === "dijkstra" && <label className="field">Highlight path to<select value={target} onChange={(e) => setTarget(+e.target.value)}>{graph.nodes.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}</select></label>}
      </div>
      {alg === "dijkstra" && (
        <fieldset style={{ border: "1px solid var(--line)", borderRadius: 8, margin: "0 0 12px", padding: "8px 12px" }}>
          <legend className="note">Edge weights (whole numbers from 1 to 99; Dijkstra needs them to stay non-negative)</legend>
          <div className="row" style={{ marginBottom: 0 }}>
            {graph.edges.map((e, i) => (
              <label className="field" key={i} style={{ width: 84 }}>{label(e.a)}–{label(e.b)}
                <input type="number" min={1} max={99} value={weights[i]} onChange={(ev) => { const v = Math.max(1, Math.min(99, Math.round(+ev.target.value) || 1)); setWeights(weights.map((w, k) => (k === i ? v : w))); setStep(0); }} />
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <svg className="vis" viewBox="0 0 520 340" role="img" aria-label={`Graph with ${graph.nodes.length} nodes and ${graph.edges.length} edges. ${alg === "bfs" ? `Visiting ${label(bs!.current)}.` : `Settled ${label(ds!.current)}.`}`}>
        {graph.edges.map((e, i) => {
          const a = graph.nodes[e.a], b = graph.nodes[e.b];
          const hot = onPath(e.a, e.b);
          return <g key={i}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={hot ? "var(--green)" : "var(--line)"} strokeWidth={hot ? 5 : 2.5} />
            {alg === "dijkstra" && <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 6} textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--ink)" stroke="var(--bg)" strokeWidth="3" paintOrder="stroke">{e.w}</text>}</g>;
        })}
        {graph.nodes.map((n) => (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={22} fill={fill[state(n.id)]} stroke={n.id === start ? "var(--ink)" : "var(--line)"} strokeWidth={n.id === start ? 3 : 1.5} />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill={state(n.id) === "none" ? "var(--ink)" : "var(--on-hue)"}>{n.label}</text>
            {ds && <text x={n.x} y={n.y + 40} textAnchor="middle" fontSize="12" fill="var(--ink2)">{ds.dist[n.id] === Infinity ? "∞" : ds.dist[n.id]}</text>}
            {bs && bs.dist[n.id] >= 0 && <text x={n.x} y={n.y + 40} textAnchor="middle" fontSize="12" fill="var(--ink2)">{bs.dist[n.id]}</text>}
          </g>
        ))}
      </svg>
      <p className="note"><span style={{ color: "var(--amber)" }}>■</span> being expanded · <span style={{ color: "var(--cyan)" }}>■</span> {alg === "bfs" ? "in the queue" : "reached, not final"} · <span style={{ color: "var(--violet)" }}>■</span> visited · <span style={{ color: "var(--green)" }}>■</span> final. Number under a node: {alg === "bfs" ? "edges from the start" : "best known cost from the start"}.</p>
      <p className="note">Node states: {graph.nodes.map((n) => `${n.label} ${{ current: "being expanded", queued: alg === "bfs" ? "in the queue" : "reached, not final", seen: "visited", done: "final", none: "not reached" }[state(n.id)]}`).join("; ")}.</p>
      <p role="status" aria-live="polite">
        {bs && <>Step {s + 1} of {steps}: took <b>{label(bs.current)}</b> from the queue. Queue is now [{bs.queue.map(label).join(", ") || "empty"}].</>}
        {ds && <>Step {s + 1} of {steps}: settled <b>{label(ds.current)}</b> at cost {ds.dist[ds.current]}. {ds.relaxed.length ? `Cheaper routes found to ${ds.relaxed.map(label).join(", ")}.` : "No cheaper route found."}</>}
        {finished && alg === "dijkstra" && (path.length ? <> Shortest path {label(start)} → {label(target)}: <b>{path.map(label).join(" → ")}</b>, cost {dj.dist[target]}.</> : <> {label(target)} cannot be reached.</>)}
        {finished && alg === "bfs" && <> Visit order: {bfs.order.map(label).join(", ")}.</>}
      </p>
      <div className="row">
        <button className="btn" type="button" onClick={() => setStep(Math.max(0, s - 1))} disabled={s === 0}>Step back</button>
        <button className="btn" type="button" data-primary="true" onClick={() => setStep(Math.min(steps - 1, s + 1))} disabled={finished}>Step</button>
        <button className="btn" type="button" onClick={() => setStep(steps - 1)} disabled={finished}>Finish</button>
        <button className="btn" type="button" onClick={() => setStep(0)}>Restart</button>
      </div>
    </div>
  );
}
