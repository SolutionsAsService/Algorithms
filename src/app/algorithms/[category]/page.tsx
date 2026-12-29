import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES } from "@/data/categories";
import { ALGORITHMS } from "@/data/index";
import { Demo } from "@/components/demos";

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ category: c.id }));

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const c = CATEGORIES.find((x) => x.id === category);
  return c ? { title: c.name, description: c.summary } : {};
}

const LABS: Record<string, { demo: string; title: string; intro: string }> = {
  sorting: { demo: "sorting-lab", title: "Sorting laboratory", intro: "Pick a dataset and an algorithm, step through every comparison and swap, then run all eight on identical data." },
};

export default async function Page({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const c = CATEGORIES.find((x) => x.id === category);
  if (!c) notFound();
  const algos = ALGORITHMS.filter((a) => a.category === c.id);
  const lab = LABS[c.id];
  return (
    <div className="wrap" data-hue={c.hue}>
      <p className="crumb"><Link href="/algorithms">Algorithms</Link></p>
      <p className="eyebrow">{c.group}</p>
      <h1>{c.name}</h1>
      <p className="lede">{c.summary}</p>
      {lab && <section aria-labelledby="lab"><h2 id="lab">{lab.title}</h2><p>{lab.intro}</p><Demo name={lab.demo} /></section>}
      <h2>Documented algorithms</h2>
      <div className="cards">
        {algos.map((a) => <Link key={a.id} className="card" href={`/algorithms/${c.id}/${a.id}`}><h3>{a.name}</h3><p>{a.summary}</p><div className="pills"><span className="pill" data-tone="hue">{a.difficulty}</span>{a.status && <span className="pill" data-tone="good">{a.status.value}</span>}</div></Link>)}
      </div>
      <h2>Planned</h2>
      <p className="muted">These are on the roadmap and have no page yet:</p>
      <ul className="plain">{c.planned.map((p) => <li key={p}>{p}</li>)}</ul>
    </div>
  );
}
