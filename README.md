# Algorithm Atlas

An interactive laboratory for algorithms, mathematics and cryptography, at **https://algorithms.shadw.app**.

Thirteen algorithms have full pages: the mathematics (typeset), a step-by-step explanation, pseudocode, the real source, a complexity table, applications, limitations and references, and a laboratory you can change:

| Area | Algorithms | Laboratory |
|---|---|---|
| Sorting | bubble, insertion, merge, quick (and selection, heap, shell, counting in the lab) | step through every comparison and swap; run all eight on one array |
| Searching, graphs | binary search, breadth-first search, Dijkstra | editable graph and weights |
| Number theory | Euclid, modular exponentiation, sieve of Eratosthenes | gcd, Bézout, square-and-multiply, primes, totient, Chinese remainder |
| Cryptography | RSA, AES | RSA from your own primes, sign, tamper, factor; AES round by round, S-box, GF(2⁸) |
| Post-quantum | ML-KEM | a toy module-lattice scheme with a noise meter, polynomial ring, real parameter sizes |
| Tools | | equation editor with plot, modular calculator, complexity explorer, comparison tool, search |

Everything runs in the browser. There is no server and no tracking.

## Accuracy

`npm run verify` runs every engine against known answers (including the FIPS 197 AES test vectors, the textbook RSA example and brute-force comparisons) and checks that every page's demo, code and links resolve. The build stops if any check fails. The ML-KEM page runs a **toy** with the same shape as ML-KEM's inner scheme: it is not ML-KEM, not tested against NIST's known-answer tests, and not secure. None of the cryptography code is constant-time or fit to protect data. See the About page for what is and is not checked.

## Develop

```bash
npm install
npm run dev      # extract code, then next dev
npm run build    # extract, verify, next build, then write and check the Shadw/Vercel files
```

`site/` is the built site and is committed; the host serves it as static files and never builds.

```
src/engines/     the algorithms, one copy each; // region: markers choose what pages show
src/data/        categories and one object per algorithm
src/components/  shell, page template, laboratories
src/app/         routes
scripts/         extract-code, verify, finish-site
design/          the brief (master-prompt.mdx)
DESIGN-LOG.md    the design record
```

## Scope

Built from `design/master-prompt.mdx`. The first release covers the brief's first-release list. Not built yet: more algorithms per category (each category page lists what is planned), the ML-DSA, SLH-DSA and FN-DSA laboratories, a hash laboratory, elliptic curves, a concept graph, learning paths, a code playground, and WebAssembly engines. The brief names MathLive, mathjs, nerdamer, Plotly, React Flow, D3 and shadcn/ui; this release uses its own small evaluator, KaTeX and hand-drawn SVG instead.
