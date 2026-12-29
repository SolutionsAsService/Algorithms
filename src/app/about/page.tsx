import type { Metadata } from "next";
import Link from "next/link";
import verify from "@/data/generated/verify.json";
import { CATEGORIES } from "@/data/categories";
import { ALGORITHMS } from "@/data/index";

export const metadata: Metadata = { title: "About this atlas", description: "What the atlas covers, how its results are checked, and what is still planned." };

export default function Page() {
  return (
    <div className="wrap">
      <h1>About this atlas</h1>
      <p className="lede">An interactive reference for algorithms, mathematics and cryptography. Each topic has the mathematics, working code and a laboratory you can change. Nothing here is a screenshot or a canned result: the code shown on a page is the code that runs in the laboratory.</p>

      <section id="accuracy" aria-labelledby="h-acc"><h2 id="h-acc">Accuracy</h2>
        <p>The build refuses to publish unless {verify.checks} automatic checks pass. They cover:</p>
        <ul className="plain">
          <li>All eight sorting algorithms against the language's own sort, on arrays of every size from 0 to 120 including duplicates, and replay of the recorded steps.</li>
          <li>Binary search, breadth-first search, and Dijkstra's algorithm against Bellman-Ford.</li>
          <li>Greatest common divisor and Bézout coefficients, modular exponentiation, modular inverse, the sieve against Miller-Rabin, the Chinese remainder theorem.</li>
          <li><b>AES against the test vectors in FIPS 197</b> (Appendix B, and Appendix C for 128, 192 and 256-bit keys), the S-box, and field multiplication.</li>
          <li>RSA with the textbook example (61, 53, 17), round trips, signatures, and the factoring attack.</li>
          <li>The toy lattice scheme decrypts for several random seeds, and the ring rule X^n = −1 holds.</li>
        </ul>
        <div className="callout"><strong>What is not checked.</strong> The ML-KEM page runs a <em>toy</em> with the same shape as ML-KEM's inner scheme. It is not ML-KEM and is not tested against NIST's known-answer tests. The parameter table and sizes are transcribed from FIPS 203 by hand. Standards statuses and dates were written from memory of the published documents and should be checked against the links on each page before you rely on them. The cryptography code is not constant-time and must never protect real data.</div>
        <p>Explanations, history and applications were written for this site. Where a claim rests on a paper or standard, the page links to it.</p>
      </section>

      <section aria-labelledby="h-cov"><h2 id="h-cov">What is here</h2>
        <p>{ALGORITHMS.length} algorithms have full pages. {CATEGORIES.length} categories list more that are planned:</p>
        <ul className="plain">{CATEGORIES.map((c) => <li key={c.id}><Link href={`/algorithms/${c.id}`}>{c.name}</Link>: {ALGORITHMS.filter((a) => a.category === c.id).length} documented, {c.planned.length} planned</li>)}</ul>
      </section>

      <section aria-labelledby="h-not"><h2 id="h-not">What is not here yet</h2>
        <ul className="plain">
          <li>Digital signature laboratories (ML-DSA, SLH-DSA, FN-DSA), a hash-function laboratory, and elliptic curves.</li>
          <li>A concept graph, learning paths, saved work and a code playground.</li>
          <li>WebAssembly or Rust engines. Everything runs in TypeScript in your browser; large numbers use JavaScript's BigInt.</li>
          <li>A graphical equation editor with handwriting-style input. Equations are typed as plain text and shown typeset.</li>
          <li>Interactive 3D, and charts built with a plotting library: plots here are drawn directly as SVG, with a table of values beside each.</li>
        </ul>
      </section>

      <section aria-labelledby="h-acc2"><h2 id="h-acc2">Accessibility</h2>
        <p>Every control works by keyboard and has a text label. Charts have a text description or a table of the same values, and meaning is never carried by colour alone: the four category colours (cyan for algorithms, green for mathematics, violet for cryptography, pink for post-quantum) always come with a name and a shape. The site follows your light or dark setting and your reduced-motion setting. If something does not work for you, that is a bug.</p>
      </section>
    </div>
  );
}
