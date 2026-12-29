import Link from "next/link";
import type { Algorithm } from "@/data/types";
import { ALGORITHMS, CODE, byId } from "@/data/index";
import { categoryById } from "@/data/categories";
import { Tex } from "./Tex";
import { Source } from "./Source";
import { Demo } from "./demos";

const TONE: Record<string, "good" | "warn" | "bad"> = { Standardized: "good", "Selected for standardization": "good", "Under evaluation": "warn", "Research proposal": "warn", Deprecated: "bad", Broken: "bad" };

export function AlgoPage({ a }: { a: Algorithm }) {
  const cat = categoryById(a.category);
  const toc = [
    ["overview", "Overview"], ["mathematics", "Mathematical foundations"], ["how-it-works", "How it works"], ["demo", "Interactive demonstration"],
    ["pseudocode", "Pseudocode"], ["implementation", "Implementation"], ["complexity", "Complexity"], ["applications", "Applications"], ["limitations", "Limitations"], ["related", "Related concepts"], ["references", "References"],
  ];
  return (
    <div className="algo" data-hue={cat.hue}>
      <article>
        <p className="crumb"><Link href="/algorithms">Algorithms</Link> › <Link href={`/algorithms/${cat.id}`}>{cat.name}</Link></p>
        <p className="eyebrow">{a.subcategory}</p>
        <h1>{a.name}</h1>
        <p className="lede">{a.summary}</p>
        <details className="jump">
          <summary>Jump to a section</summary>
          <ul>{toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
        </details>
        <div className="pills">
          <span className="pill" data-tone="hue">{a.difficulty}</span>
          {a.status && <span className="pill" data-tone={TONE[a.status.value]}>{a.status.value}</span>}
          {a.tags.slice(0, 5).map((t) => <span className="pill" key={t}>{t}</span>)}
        </div>
        {a.status && <div className="callout" data-tone="info"><strong>Standards status: {a.status.value}.</strong> {a.status.note}</div>}

        <section id="overview" className="sec" aria-labelledby="h-overview">
          <h2 id="h-overview">Overview</h2>
          <h3>The problem</h3><p>{a.problem}</p>
          <h3>History</h3><p>{a.history}</p>
          {a.prerequisites.length > 0 && <p className="note">Helpful first: {a.prerequisites.join(", ")}.</p>}
        </section>

        <section id="mathematics" className="sec" aria-labelledby="h-math">
          <h2 id="h-math">Mathematical foundations</h2>
          {a.mathematics.map((m) => (
            <div className="eq" key={m.concept}>
              <h3>{m.concept}</h3>
              <Tex tex={m.tex} display />
              <p className="plain">{m.plain}</p>
              <p>{m.explanation}</p>
              <dl className="vars">{Object.entries(m.variables).map(([k, v]) => <div key={k} style={{ display: "contents" }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            </div>
          ))}
        </section>

        <section id="how-it-works" className="sec" aria-labelledby="h-how">
          <h2 id="h-how">How it works</h2>
          <ol className="plain">{a.howItWorks.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </section>

        <section id="demo" className="sec" aria-labelledby="h-demo">
          <h2 id="h-demo">Interactive demonstration</h2>
          {a.caution && <div className="callout"><strong>Read this first.</strong> {a.caution}</div>}
          <Demo name={a.demo} />
        </section>

        <section id="pseudocode" className="sec" aria-labelledby="h-pseudo">
          <h2 id="h-pseudo">Pseudocode</h2>
          <pre className="src" tabIndex={0} aria-label="Pseudocode"><code>{a.pseudocode}</code></pre>
        </section>

        <section id="implementation" className="sec" aria-labelledby="h-impl">
          <h2 id="h-impl">Implementation</h2>
          <p className="note">TypeScript, copied from the source file the laboratory above runs. It is not a separate illustration.</p>
          {a.code.map((c) => <Source key={c.key} code={CODE[c.key]} title={c.title} />)}
        </section>

        <section id="complexity" className="sec" aria-labelledby="h-cx">
          <h2 id="h-cx">Complexity</h2>
          <div className="tablewrap">
            <table className="dtable"><thead><tr><th scope="col">Best case</th><th scope="col">Average case</th><th scope="col">Worst case</th><th scope="col">Space</th></tr></thead>
              <tbody><tr><td className="mono">{a.complexity.best}</td><td className="mono">{a.complexity.average}</td><td className="mono">{a.complexity.worst}</td><td className="mono">{a.complexity.space}</td></tr></tbody></table>
          </div>
          {a.complexity.note && <p className="note">{a.complexity.note}</p>}
        </section>

        <section id="applications" className="sec" aria-labelledby="h-app">
          <h2 id="h-app">Applications</h2>
          <ul className="plain">{a.applications.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>

        <section id="limitations" className="sec" aria-labelledby="h-lim">
          <h2 id="h-lim">Limitations</h2>
          <ul className="plain">{a.limitations.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>

        <section id="related" className="sec" aria-labelledby="h-rel">
          <h2 id="h-rel">Related concepts</h2>
          <div className="cards">
            {a.related.map((id) => { const r = byId(id); return r ? <Link className="card" key={id} href={`/algorithms/${r.category}/${r.id}`} data-hue={categoryById(r.category).hue}><h3>{r.name}</h3><p>{r.summary}</p></Link> : null; })}
          </div>
        </section>

        <section id="references" className="sec" aria-labelledby="h-ref">
          <h2 id="h-ref">References</h2>
          <ul className="plain">{a.references.map((r) => (
            <li key={r.title}>{r.url ? <a href={r.url} rel="noopener">{r.title}</a> : r.title}{r.citation ? <span className="muted">. {r.citation}</span> : null}</li>
          ))}</ul>
        </section>
      </article>

      <aside className="algo-aside" aria-label="On this page">
        <h2 className="toc-wide">On this page</h2>
        <ul className="toc-wide">{toc.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
        <h2>Complexity</h2>
        <table className="cx"><tbody>
          <tr><th scope="row">Best</th><td>{a.complexity.best}</td></tr><tr><th scope="row">Average</th><td>{a.complexity.average}</td></tr>
          <tr><th scope="row">Worst</th><td>{a.complexity.worst}</td></tr><tr><th scope="row">Space</th><td>{a.complexity.space}</td></tr>
        </tbody></table>
        {a.prerequisites.length > 0 && <><h2>Prerequisites</h2><ul>{a.prerequisites.map((p) => <li key={p} className="muted">{p}</li>)}</ul></>}
        <h2>Related</h2>
        <ul>{a.related.map((id) => { const r = byId(id); return r ? <li key={id}><Link href={`/algorithms/${r.category}/${r.id}`}>{r.name.replace(/ \(.*\)$/, "")}</Link></li> : null; })}</ul>
      </aside>
    </div>
  );
}

export const allParams = () => ALGORITHMS.map((a) => ({ category: a.category, slug: a.id }));
