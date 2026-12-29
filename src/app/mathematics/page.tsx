import type { Metadata } from "next";
import Link from "next/link";
import { EquationLab } from "@/components/labs/EquationLab";
import { ModularCalculator, NumberTheoryLab } from "@/components/demos";
import { SieveDemo } from "@/components/labs/SieveDemo";
import { inCategory } from "@/data/index";

export const metadata: Metadata = { title: "Mathematics laboratory", description: "Edit equations, compute modular arithmetic, and explore primes, gcd and the Chinese remainder theorem." };

export default function Page() {
  return (
    <div className="wrap" data-hue="green">
      <p className="eyebrow">Laboratory</p>
      <h1>Mathematics laboratory</h1>
      <p className="lede">Four tools that the cryptography pages rely on: an equation editor, a modular calculator, number theory and a prime sieve. Everything recomputes as you type.</p>
      <nav aria-label="On this page" className="seg" style={{ margin: "12px 0" }}>
        {[["equations", "Equations"], ["modular", "Modular arithmetic"], ["number-theory", "Number theory"], ["primes", "Primes"]].map(([id, l]) => <a key={id} className="btn" href={`#${id}`} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>{l}</a>)}
      </nav>
      <section id="equations" aria-labelledby="h-eq"><h2 id="h-eq">Editable equations</h2><EquationLab /></section>
      <section id="modular" aria-labelledby="h-mod"><h2 id="h-mod">Modular arithmetic</h2><ModularCalculator /></section>
      <section id="number-theory" aria-labelledby="h-nt"><h2 id="h-nt">Number theory</h2><NumberTheoryLab /></section>
      <section id="primes" aria-labelledby="h-pr"><h2 id="h-pr">The sieve of Eratosthenes</h2><SieveDemo /></section>
      <h2>Algorithm pages in this area</h2>
      <div className="cards">{inCategory("number-theory").map((a) => <Link className="card" key={a.id} href={`/algorithms/${a.category}/${a.id}`}><h3>{a.name}</h3><p>{a.summary}</p></Link>)}</div>
    </div>
  );
}
