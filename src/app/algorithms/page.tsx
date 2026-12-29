import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES } from "@/data/categories";
import { ALGORITHMS } from "@/data/index";

export const metadata: Metadata = { title: "All algorithms", description: "Every documented algorithm in the atlas, by category." };

export default function Page() {
  return (
    <div className="wrap">
      <h1>All algorithms</h1>
      <p className="lede">{ALGORITHMS.length} algorithms with full pages: mathematics, working code, an interactive demonstration, complexity and references. Each category also lists what is planned.</p>
      {CATEGORIES.map((c) => (
        <section key={c.id} data-hue={c.hue} aria-labelledby={`c-${c.id}`}>
          <h2 id={`c-${c.id}`}><Link href={`/algorithms/${c.id}`}>{c.name}</Link></h2>
          <p className="muted">{c.summary}</p>
          <div className="cards">
            {ALGORITHMS.filter((a) => a.category === c.id).map((a) => <Link key={a.id} className="card" href={`/algorithms/${c.id}/${a.id}`}><h3>{a.name}</h3><p>{a.summary}</p></Link>)}
          </div>
        </section>
      ))}
    </div>
  );
}
