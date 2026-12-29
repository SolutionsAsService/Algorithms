import Link from "next/link";
import { Poster } from "@/components/Poster";
import { SearchBox } from "@/components/SearchBox";
import { computeFigures } from "@/lib/figures";
import { ALGORITHMS } from "@/data/index";
import { CATEGORIES } from "@/data/categories";
import verify from "@/data/generated/verify.json";

export default function Home() {
  const f = computeFigures();
  return (
    <div className="wrap">
      <section className="hero" aria-labelledby="t">
        <h1 id="t">Algorithms you can run and step through</h1>
        <p className="lede">{ALGORITHMS.length} algorithms from sorting to cryptography. Each has its mathematics, its code and a lab where you change the input.</p>
        <Poster f={f} />
        <p className="note toy-note">The cryptography labs use small numbers and a toy lattice scheme. They show the method and protect nothing.</p>
        <p className="verified"><span>Every build runs <b>{verify.checks}</b> checks of the algorithms against known answers, including the AES test vectors in FIPS 197, and stops if one fails.</span><Link href="/about#accuracy">What is and is not checked</Link></p>
      </section>

      <section aria-labelledby="find" style={{ marginTop: 36 }}>
        <h2 id="find">Find something</h2>
        <SearchBox large name="Search from the home page" />
      </section>

      <section aria-labelledby="start">
        <h2 id="start">Where to start</h2>
        <div className="cards">
          <Link className="card" href="/algorithms/sorting" data-hue="cyan"><h3>Watch eight sorts race</h3><p>Same data, same counters. Step through every comparison and swap.</p></Link>
          <Link className="card" href="/algorithms/cryptography/rsa" data-hue="violet"><h3>Build RSA, then break it</h3><p>Pick two primes, encrypt, sign, and watch factoring recover the secret key.</p></Link>
          <Link className="card" href="/algorithms/cryptography/aes" data-hue="violet"><h3>Step through AES</h3><p>Every round of the FIPS 197 example, byte by byte, with the S-box open beside it.</p></Link>
          <Link className="card" href="/algorithms/post-quantum/ml-kem" data-hue="pink"><h3>See why ML-KEM decrypts</h3><p>A small noisy lattice scheme with a noise meter: change the parameters and break it.</p></Link>
          <Link className="card" href="/mathematics" data-hue="green"><h3>Edit an equation</h3><p>Type a formula, drag its parameters, and read the plot beside the typeset result.</p></Link>
          <Link className="card" href="/compare" data-hue="ink"><h3>Compare algorithms</h3><p>Side by side: cost, memory, status, and measured operation counts.</p></Link>
        </div>
      </section>

      <section aria-labelledby="cats">
        <h2 id="cats">Browse by category</h2>
        <div className="cards">
          {CATEGORIES.map((c) => <Link key={c.id} className="card" href={`/algorithms/${c.id}`} data-hue={c.hue}><h3><span className="dot" aria-hidden="true" style={{ display: "inline-block", marginRight: 8 }} />{c.name}</h3><p>{c.summary}</p></Link>)}
        </div>
      </section>
    </div>
  );
}
