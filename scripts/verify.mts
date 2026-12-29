// Checks every engine against known answers (FIPS 197 vectors, textbook RSA, brute force) before a build.
import { SORTS, runSort, randomArray, applyEvent } from "../src/engines/sorting.ts";
import { binarySearch, binarySearchTrace } from "../src/engines/searching.ts";
import { SAMPLE_GRAPH, bfsTrace, dijkstraTrace, pathTo } from "../src/engines/graph.ts";
import { gcd, extGcd, modPow, modInverse, isPrime, sieve, crt, totient, factorize, gcdSteps, modPowSteps } from "../src/engines/number-theory.ts";
import { makeKey, encryptNumber, decryptNumber, signNumber, verifyNumber, attack, textToBlocks, blocksToText } from "../src/engines/rsa.ts";
import { encrypt as aes, SBOX, toHex, fromHex, gfMul } from "../src/engines/aes.ts";
import { keyGen, encrypt as kemEnc, decrypt as kemDec, polyMul, zero } from "../src/engines/mlkem-toy.ts";
import { compile } from "../src/engines/expr.ts";
import { GROWTH } from "../src/engines/complexity.ts";
import { ALGORITHMS, CODE } from "../src/data/index.ts";
import { CATEGORIES } from "../src/data/categories.ts";
import { DEMO_KEYS } from "../src/data/demo-keys.ts";

let checks = 0;
function ok(cond: unknown, what: string) {
  checks++;
  if (!cond) { console.error(`FAIL: ${what}`); process.exitCode = 1; }
}
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// sorting: every algorithm, several sizes, with duplicates; replaying the recorded events rebuilds the result
for (const info of SORTS) {
  for (const n of [0, 1, 2, 3, 17, 64, 120]) {
    for (const seed of [1, 2, 3]) {
      const input = randomArray(n, seed * 31 + n, 20);
      const r = runSort(info.id, input);
      ok(eq(r.sorted, input.slice().sort((a, b) => a - b)), `${info.id} sorts n=${n} seed=${seed}`);
      const replay = input.slice();
      for (const e of r.events) applyEvent(replay, e);
      ok(eq(replay, r.sorted), `${info.id} events replay n=${n}`);
    }
  }
  const sortedIn = Array.from({ length: 40 }, (_, i) => i + 1);
  ok(runSort(info.id, sortedIn).comparisons >= 0, `${info.id} runs on sorted input`);
}
ok(runSort("bubble-sort", Array.from({ length: 50 }, (_, i) => i)).comparisons === 49, "bubble sort stops after one pass on sorted input (n-1 comparisons)");
ok(runSort("counting-sort", [3, 1, 2, 3, 0]).comparisons === 0, "counting sort makes no comparisons");

// searching
const sortedArr = [1, 3, 5, 7, 9, 11, 13, 15];
for (let i = 0; i < sortedArr.length; i++) ok(binarySearch(sortedArr, sortedArr[i]) === i, `binary search finds ${sortedArr[i]}`);
ok(binarySearch(sortedArr, 4) === -1 && binarySearchTrace(sortedArr, 4).index === -1, "binary search reports a miss");
ok(binarySearchTrace(Array.from({ length: 1024 }, (_, i) => i), 1023).steps.length <= 11, "binary search needs at most log2(n)+1 steps");

// graphs
const bfs = bfsTrace(SAMPLE_GRAPH, 0);
ok(bfs.order.length === 7 && bfs.order[0] === 0, "BFS visits every node from A");
const dj = dijkstraTrace(SAMPLE_GRAPH, 0);
const n = SAMPLE_GRAPH.nodes.length;
const bf = new Array(n).fill(Infinity); bf[0] = 0; // Bellman-Ford as the independent check
for (let k = 0; k < n; k++) for (const e of SAMPLE_GRAPH.edges) { bf[e.b] = Math.min(bf[e.b], bf[e.a] + e.w); bf[e.a] = Math.min(bf[e.a], bf[e.b] + e.w); }
ok(eq(dj.dist, bf), `Dijkstra agrees with Bellman-Ford: ${dj.dist.join(",")}`);
ok(pathTo(dj.prev, 6)[0] === 0, "Dijkstra path ends at the target");

// number theory
ok(gcd(48n, 18n) === 6n && gcd(17n, 5n) === 1n && gcd(0n, 9n) === 9n, "gcd");
ok(gcdSteps(1071n, 462n).g === 21n, "Euclid trace gives 21 for 1071 and 462");
const eg = extGcd(240n, 46n);
ok(eg.g === 2n && 240n * eg.x + 46n * eg.y === 2n, "extended Euclid satisfies Bezout");
ok(modPow(4n, 13n, 497n) === 445n, "modPow 4^13 mod 497 = 445");
ok(modPowSteps(4n, 13n, 497n).value === 445n, "modPow trace agrees");
ok(modInverse(3n, 11n) === 4n && modInverse(6n, 9n) === null, "modular inverse");
const sv = sieve(2000);
let primeOk = true;
for (let k = 0; k <= 2000; k++) if (sv[k] !== isPrime(BigInt(k))) primeOk = false;
ok(primeOk, "sieve and Miller-Rabin agree up to 2000");
ok(isPrime(2n ** 61n - 1n) && !isPrime(2n ** 61n + 1n), "Miller-Rabin on 2^61-1");
ok(crt([2n, 3n, 2n], [3n, 5n, 7n])?.x === 23n, "Chinese remainder theorem (23)");
ok(totient(36n) === 12n && eq(factorize(360n).factors.map(String), ["2", "2", "2", "3", "3", "5"]), "totient and factorization");

// RSA: the classic example p=61, q=53, e=17
const rk = makeKey(61n, 53n, 17n);
ok(rk.ok && rk.key.n === 3233n && rk.key.phi === 3120n && rk.key.d === 2753n, "RSA key 61,53,17 gives n=3233, phi=3120, d=2753");
if (rk.ok) {
  ok(encryptNumber(65n, rk.key) === 2790n && decryptNumber(2790n, rk.key) === 65n, "RSA encrypts 65 to 2790 and back");
  ok(verifyNumber(signNumber(123n, rk.key), 123n, rk.key), "RSA signature verifies");
  ok(!verifyNumber(signNumber(123n, rk.key) + 1n, 123n, rk.key), "RSA signature fails when changed");
  const blocks = textToBlocks("Hi", rk.key.n);
  ok("blocks" in blocks && blocksToText(blocks.blocks.map((b) => decryptNumber(encryptNumber(b, rk.key), rk.key))) === "Hi", "RSA text round trip");
  const atk = attack(rk.key.n, rk.key.e);
  ok(atk.broken && atk.d === 2753n, "factoring 3233 recovers d");
}
ok(!makeKey(60n, 53n, 17n).ok && !makeKey(61n, 53n, 3120n).ok, "RSA rejects bad inputs");

// AES: FIPS 197 appendix B and C
const v = (h: string, len = 16) => fromHex(h, len)!;
ok(toHex(aes(v("3243f6a8885a308d313198a2e0370734"), v("2b7e151628aed2a6abf7158809cf4f3c")).cipher) === "3925841d02dc09fbdc118597196a0b32", "AES-128 FIPS 197 appendix B");
ok(toHex(aes(v("00112233445566778899aabbccddeeff"), v("000102030405060708090a0b0c0d0e0f")).cipher) === "69c4e0d86a7b0430d8cdb78070b4c55a", "AES-128 FIPS 197 C.1");
ok(toHex(aes(v("00112233445566778899aabbccddeeff"), v("000102030405060708090a0b0c0d0e0f1011121314151617", 24)).cipher) === "dda97ca4864cdfe06eaf70a0ec0d7191", "AES-192 FIPS 197 C.2");
ok(toHex(aes(v("00112233445566778899aabbccddeeff"), v("000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f", 32)).cipher) === "8ea2b7ca516745bfeafc49904b496089", "AES-256 FIPS 197 C.3");
ok(SBOX[0x00] === 0x63 && SBOX[0x01] === 0x7c && SBOX[0x53] === 0xed && SBOX[0xff] === 0x16, "S-box entries from FIPS 197");
ok(gfMul(0x57, 0x83) === 0xc1 && gfMul(0x57, 0x13) === 0xfe, "GF(2^8) products from FIPS 197 section 4.2");
ok(aes(v("3243f6a8885a308d313198a2e0370734"), v("2b7e151628aed2a6abf7158809cf4f3c")).trace.length === 1 + 1 + 9 * 4 + 3, "AES-128 trace has 41 steps");

// toy module-lattice scheme
const params = { n: 8, q: 3329, k: 2, eta: 2 };
for (const seed of [1, 2, 3, 4, 5]) {
  const keys = keyGen(params, seed);
  const bits = [1, 0, 1, 1, 0, 0, 1, 0];
  const c = kemEnc(params, keys, bits, seed + 100);
  ok(eq(kemDec(params, keys, c).bits, bits), `toy scheme decrypts (seed ${seed})`);
}
const xn = zero(4); xn[3] = 1; const x1 = zero(4); x1[1] = 1;
ok(eq(polyMul(xn, x1, 17), [16, 0, 0, 0]), "X^3 * X = X^4 = -1 in Z_17[X]/(X^4+1)");

// expressions
const f = compile("a*x^2 + b*x + c");
ok(f.run({ a: 2, b: 3, c: 1, x: 2 }) === 15 && eq(f.vars.sort(), ["a", "b", "c", "x"]), "expression a x^2 + b x + c");
ok(compile("-2^2").run({}) === -4 && compile("2x").run({ x: 5 }) === 10 && Math.abs(compile("sin(pi/2)").run({}) - 1) < 1e-12, "expression precedence, implicit product, functions");
let threw = false; try { compile("2 +* 3"); } catch { threw = true; }
ok(threw, "expression syntax errors are reported");

// complexity
ok(GROWTH.find((g) => g.id === "logn")!.f(1024) === 10 && GROWTH.find((g) => g.id === "nfact")!.f(5) === 120, "growth functions");

// content: every reference a page makes must resolve, so no page can ship with a dead demo or missing code
const ids = new Set(ALGORITHMS.map((a) => a.id));
ok(ids.size === ALGORITHMS.length, "algorithm ids are unique");
for (const a of ALGORITHMS) {
  ok(CATEGORIES.some((c) => c.id === a.category), `${a.id}: category exists`);
  ok(DEMO_KEYS.includes(a.demo), `${a.id}: demo key ${a.demo} is registered`);
  for (const c of a.code) ok(typeof CODE[c.key] === "string" && CODE[c.key].length > 20, `${a.id}: code region ${c.key} exists`);
  for (const r of a.related) ok(ids.has(r), `${a.id}: related ${r} exists`);
  ok(a.mathematics.length > 0 && a.references.length > 0 && a.howItWorks.length > 0, `${a.id}: has mathematics, steps and references`);
  if (a.category === "cryptography" || a.category === "post-quantum") ok(!!a.status && !!a.caution, `${a.id}: crypto page has a standards status and a caution`);
}

console.log(`${checks} checks, ${process.exitCode ? "FAILED" : "all passed"}`);
if (!process.exitCode) {
  // the site prints this number, so it is written by the run that earned it
  const { writeFileSync, mkdirSync } = await import("node:fs");
  mkdirSync("src/data/generated", { recursive: true });
  writeFileSync("src/data/generated/verify.json", JSON.stringify({ checks }) + "\n");
}
