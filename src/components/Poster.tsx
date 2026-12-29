import Link from "next/link";
import type { Figures } from "@/lib/figures";
import { SAMPLE_GRAPH } from "@/engines/graph";

const hex = (b: number) => b.toString(16).padStart(2, "0");

function SortGlyph({ f }: { f: Figures["sorting"] }) {
  const w = 120 / f.half.length;
  return <svg viewBox="0 0 120 56" aria-hidden="true">{f.half.map((v, i) => <rect key={i} x={i * w + 0.8} y={56 - (v / f.max) * 54} width={w - 1.6} height={(v / f.max) * 54} fill="var(--hue)" opacity={0.35 + 0.65 * (i / f.half.length)} />)}</svg>;
}
function GraphGlyph({ f }: { f: Figures["searching"] }) {
  const sx = 120 / 520, sy = 56 / 340;
  const on = (a: number, b: number) => f.path.some((p, i) => i < f.path.length - 1 && ((p === a && f.path[i + 1] === b) || (p === b && f.path[i + 1] === a)));
  return (
    <svg viewBox="0 0 120 56" aria-hidden="true">
      {SAMPLE_GRAPH.edges.map((e, i) => { const a = SAMPLE_GRAPH.nodes[e.a], b = SAMPLE_GRAPH.nodes[e.b]; return <line key={i} x1={a.x * sx} y1={a.y * sy} x2={b.x * sx} y2={b.y * sy} stroke={on(e.a, e.b) ? "var(--hue)" : "var(--line)"} strokeWidth={on(e.a, e.b) ? 2.6 : 1.2} />; })}
      {SAMPLE_GRAPH.nodes.map((n) => <circle key={n.id} cx={n.x * sx} cy={n.y * sy} r={f.path.includes(n.id) ? 3.6 : 2.6} fill={f.path.includes(n.id) ? "var(--hue)" : "var(--ink2)"} />)}
    </svg>
  );
}
function PrimeGlyph({ f }: { f: Figures["math"] }) {
  const set = new Set(f.primes);
  return <svg viewBox="0 0 120 56" aria-hidden="true">{Array.from({ length: 49 }, (_, i) => i + 2).map((k, i) => <rect key={k} x={(i % 10) * 12 + 1} y={Math.floor(i / 10) * 11 + 1} width="10" height="9" rx="1.5" fill={set.has(k) ? "var(--hue)" : "var(--surface2)"} />)}</svg>;
}
function AesGlyph({ f }: { f: Figures["crypto"] }) {
  return <svg viewBox="0 0 120 56" aria-hidden="true">{[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => { const b = f.state[r + 4 * c]; return <g key={r + "-" + c}><rect x={c * 30 + 1} y={r * 14 + 1} width="28" height="12" rx="2" fill="var(--hue)" opacity={0.25 + 0.75 * (b / 255)} /><text x={c * 30 + 15} y={r * 14 + 10.4} textAnchor="middle" fontSize="8.5" fontFamily="var(--mono)" fill="var(--ink)">{hex(b)}</text></g>; }))}</svg>;
}
function KemGlyph({ f }: { f: Figures["pq"] }) {
  const w = 120 / f.noise.length, mid = 28, k = 24 / (f.q / 2);
  return (
    <svg viewBox="0 0 120 56" aria-hidden="true">
      <rect x="0" y={mid - f.limit * k} width="120" height={f.limit * k * 2} fill="var(--surface2)" />
      <line x1="0" x2="120" y1={mid} y2={mid} stroke="var(--line)" />
      {f.noise.map((v, i) => <rect key={i} x={i * w + 1} y={v >= 0 ? mid - v * k : mid} width={w - 2} height={Math.max(Math.abs(v) * k, 1)} fill="var(--hue)" />)}
    </svg>
  );
}
function CurveGlyph() {
  const fs: [string, (n: number) => number][] = [["n", (n) => n], ["nlogn", (n) => n * Math.log2(n)], ["n2", (n) => n * n], ["2n", (n) => 2 ** n]];
  return (
    <svg viewBox="0 0 120 56" aria-hidden="true">
      {fs.map(([id, f], j) => { let d = ""; for (let i = 1; i <= 40; i++) { const n = i / 2, y = 54 - Math.min(f(n) / 400, 1) * 52; d += `${i === 1 ? "M" : "L"}${(i / 40) * 118 + 1} ${y.toFixed(1)}`; } return <path key={id} d={d} fill="none" stroke="var(--hue)" strokeWidth="1.8" opacity={0.35 + 0.22 * j} />; })}
    </svg>
  );
}

export function Poster({ f }: { f: Figures }) {
  const sup = (n: string) => <sup>{n}</sup>;
  const tiles = [
    { hue: "cyan", wide: true, href: "/algorithms/sorting", title: "Sorting", short: "comparisons, one list of 64", glyph: <SortGlyph f={f.sorting} />, fig: <>{f.sorting.bubble.toLocaleString("en-US")} vs {f.sorting.merge}</>, line: `comparisons to sort one random list of ${f.sorting.n} numbers: bubble sort against merge sort` },
    { hue: "cyan", href: "/algorithms/graphs", title: "Searching and graphs", short: "looks to find 1 of 100", glyph: <GraphGlyph f={f.searching} />, fig: <>{f.searching.maxProbes} not {f.searching.linear}</>, line: `looks to find any item in a sorted list of 100, against up to 100 one by one` },
    { hue: "green", href: "/mathematics", title: "Mathematics", short: "= 4¹³ mod 497; primes by the sieve", glyph: <PrimeGlyph f={f.math} />, fig: <>{f.math.powValue}</>, line: `is 4¹³ mod 497, found by repeated squaring; ${f.math.primesCount} primes below 50 by the sieve` },
    { hue: "violet", wide: true, href: "/algorithms/cryptography", title: "Cryptography", short: "AES-128 on the FIPS 197 example", glyph: <AesGlyph f={f.crypto} />, fig: <>{f.crypto.cipher.slice(0, 8)}…</>, line: "what AES-128 outputs for the example in its standard (FIPS 197), and RSA with small numbers you can break yourself" },
    { hue: "pink", href: "/algorithms/post-quantum", title: "Post-quantum", short: "ML-KEM-768 key size; strip is toy noise", glyph: <KemGlyph f={f.pq} />, fig: <>{f.pq.ek.toLocaleString("en-US")} bytes</>, line: `size of an ${f.pq.name} public key. The strip is the noise of a toy scheme (n = 16), not ML-KEM` },
    { hue: "ink", href: "/complexity", title: "Complexity", short: "operations at n = 100", glyph: <CurveGlyph />, fig: <>10{sup("4")} vs 10{sup(f.complexity.expPower)}</>, line: `operations at n = 100: n² = ${f.complexity.n2Text}; 2ⁿ ≈ ${f.complexity.expMantissa} × 10${[...f.complexity.expPower].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join("")}` },
  ];
  return (
    <ul className="poster" aria-label="The six parts of the atlas">
      {tiles.map((t) => (
        <li key={t.title} data-hue={t.hue} className={t.wide ? "wide" : undefined}>
          <Link href={t.href} className="tile">
            <span className="glyph">{t.glyph}</span>
            <span className="tile-title">{t.title}</span>
            <span className="tile-fig">{t.fig}</span>
            <span className="tile-line"><span className="long">{t.line}</span><span className="short">{t.short}</span></span>
            <span className="tile-go" aria-hidden="true">Open →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
