// Every number printed on the home page is computed here, from the engines, when the site is built.
import { SORTS, applyEvent, randomArray, runSort } from "@/engines/sorting.ts";
import { binarySearchTrace } from "@/engines/searching.ts";
import { SAMPLE_GRAPH, adjacency, dijkstra, pathTo } from "@/engines/graph.ts";
import { modPow, sieveSteps } from "@/engines/number-theory.ts";
import { encrypt, fromHex, toHex } from "@/engines/aes.ts";
import { ML_KEM_SETS, centred, decrypt, encrypt as kemEncrypt, keyGen } from "@/engines/mlkem-toy.ts";
import { GROWTH, format } from "@/engines/complexity.ts";

export function computeFigures() {
  // sorting: half-way through a bubble sort of 28 numbers, and the cost of eight sorts on 64
  const small = randomArray(28, 3);
  const bub = runSort("bubble-sort", small);
  const half = small.slice();
  for (let i = 0; i < Math.floor(bub.events.length / 2); i++) applyEvent(half, bub.events[i]);
  const data64 = randomArray(64, 5);
  const counts = Object.fromEntries(SORTS.map((s) => [s.id, runSort(s.id, data64, false).comparisons]));

  // searching and graphs
  const hundred = Array.from({ length: 100 }, (_, i) => i + 1);
  const maxProbes = Math.max(...hundred.map((t) => binarySearchTrace(hundred, t).steps.length));
  const dj = dijkstra(adjacency(SAMPLE_GRAPH), 0);
  const path = pathTo(dj.prev, 6);

  // mathematics
  const sv = sieveSteps(50);

  // cryptography
  const ct = encrypt(fromHex("3243f6a8885a308d313198a2e0370734", 16)!, fromHex("2b7e151628aed2a6abf7158809cf4f3c", 16)!).cipher;

  // post-quantum
  const p = { n: 16, q: 97, k: 2, eta: 2 };
  const keys = keyGen(p, 4);
  const msg = Array.from({ length: 16 }, (_, i) => (i * 5) % 3 === 0 ? 1 : 0);
  const dec = decrypt(p, keys, kemEncrypt(p, keys, msg, 1004), msg);
  const kem768 = ML_KEM_SETS[1];

  // complexity
  const g = (id: string) => GROWTH.find((x) => x.id === id)!;

  return {
    sorting: { half, max: Math.max(...small), bubble: counts["bubble-sort"], merge: counts["merge-sort"], n: 64, algorithms: SORTS.length },
    searching: { maxProbes, linear: 100, path, cost: dj.dist[6], pathLabels: path.map((i) => SAMPLE_GRAPH.nodes[i].label).join("→") },
    math: { powValue: String(modPow(4n, 13n, 497n)), primes: sv.primes, primesCount: sv.primes.length },
    crypto: { cipher: toHex(ct), state: ct },
    pq: { name: kem768.name, ek: kem768.ek, noise: dec.noise.map((x) => centred(x, p.q)), limit: p.q / 4, q: p.q, ct: kem768.ct },
    complexity: { n2: g("n2").f(100), n2Text: format(g("n2").f(100)), expText: format(g("2n").f(100)), expMantissa: g("2n").f(100).toExponential(2).split("e+")[0], expPower: g("2n").f(100).toExponential(2).split("e+")[1] },
  };
}
export type Figures = ReturnType<typeof computeFigures>;
