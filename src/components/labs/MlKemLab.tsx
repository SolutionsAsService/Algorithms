"use client";
import { useMemo, useState } from "react";
import { ML_KEM_SETS, centred, decrypt, encrypt, keyGen, polyMul, rng, uniformPoly, type Poly } from "@/engines/mlkem-toy";

const fmtPoly = (p: Poly, q: number, signed = false) => {
  const parts: string[] = [];
  p.forEach((c0, i) => { const c = signed ? centred(c0, q) : c0; if (c === 0) return; parts.push(`${c}${i === 0 ? "" : i === 1 ? "X" : `X^${i}`}`); });
  return parts.length ? parts.join(" + ").replace(/\+ -/g, "− ") : "0";
};

function PolyLab() {
  const [n, setN] = useState(4), [q, setQ] = useState(17);
  const [a, setA] = useState("1, 2, 3, 4"), [b, setB] = useState("0, 0, 0, 1");
  const parse = (t: string) => { const v = t.split(/[\s,]+/).filter(Boolean).map(Number); return v.length === n && v.every((x) => Number.isInteger(x)) ? v.map((x) => ((x % q) + q) % q) : null; };
  const pa = parse(a), pb = parse(b);
  return (
    <div className="lab" data-hue="pink">
      <h3>Polynomial ring laboratory: R_q = Z_q[X]/(X^n + 1)</h3>
      <div className="row">
        <label className="field">n (coefficients)<select value={n} onChange={(e) => { const v = +e.target.value; setN(v); setA(Array.from({ length: v }, (_, i) => i + 1).join(", ")); setB(Array.from({ length: v }, (_, i) => (i === v - 1 ? 1 : 0)).join(", ")); }}><option>2</option><option>4</option><option>8</option></select></label>
        <label className="field">q (modulus)<select value={q} onChange={(e) => setQ(+e.target.value)}><option>7</option><option>17</option><option>97</option><option>3329</option></select></label>
      </div>
      <div className="row">
        <label className="field" style={{ flex: "1 1 220px" }}>a: {n} coefficients, lowest power first<input value={a} onChange={(e) => setA(e.target.value)} aria-invalid={!pa || undefined} /></label>
        <label className="field" style={{ flex: "1 1 220px" }}>b: {n} coefficients<input value={b} onChange={(e) => setB(e.target.value)} aria-invalid={!pb || undefined} /></label>
      </div>
      {(!pa || !pb) && <p className="err" role="alert">Enter exactly {n} whole numbers in each box, separated by commas.</p>}
      {pa && pb && (
        <>
          <p>a = <span className="mono">{fmtPoly(pa, q)}</span></p><p>b = <span className="mono">{fmtPoly(pb, q)}</span></p>
          <p>a × b mod (X^{n} + 1, {q}) = <b className="mono" style={{ color: "var(--green)" }}>{fmtPoly(polyMul(pa, pb, q), q)}</b></p>
          <p className="note">Try the defaults: X^{n - 1} times X is X^{n}, which the ring replaces by −1. That sign flip when a term runs off the end is the only thing that makes this ring different from ordinary polynomials mod q.</p>
        </>
      )}
    </div>
  );
}

export function MlKemLab() {
  const [n, setN] = useState(8), [q, setQ] = useState(97), [k, setK] = useState(2), [eta, setEta] = useState(2);
  const [seed, setSeed] = useState(1);
  const [bits, setBits] = useState<number[]>([1, 0, 1, 1, 0, 0, 1, 0]);
  const msg = useMemo(() => Array.from({ length: n }, (_, i) => bits[i] ?? 0), [bits, n]);
  const p = useMemo(() => ({ n, q, k, eta }), [n, q, k, eta]);
  const run = useMemo(() => {
    const keys = keyGen(p, seed);
    const c = encrypt(p, keys, msg, seed + 1000);
    const d = decrypt(p, keys, c, msg);
    return { keys, c, d };
  }, [p, seed, msg]);
  const maxNoise = Math.max(...run.d.noise.map(Math.abs));
  const ok = run.d.bits.every((b, i) => b === msg[i]);
  const limit = q / 4;
  const worst = (eta * eta * n * k * 2 + eta); // loose bound: |e^T r| + |e2| + |s^T e1| <= 2 k n eta^2 + eta
  const [tries, setTries] = useState<null | { fails: number; total: number }>(null);
  const trial = () => { let f = 0; const T = 200; for (let i = 0; i < T; i++) { const kk = keyGen(p, 5000 + i); const c = encrypt(p, kk, msg, 9000 + i); const d = decrypt(p, kk, c, msg); if (!d.bits.every((b, j) => b === msg[j])) f++; } setTries({ fails: f, total: T }); };

  return (
    <>
      <div className="lab" data-hue="pink">
        <h3>Toy module-lattice encryption (not ML-KEM, not secure)</h3>
        <div className="row">
          <label className="field">n (polynomial length)<select value={n} onChange={(e) => { setN(+e.target.value); setTries(null); }}><option>4</option><option>8</option><option>16</option></select></label>
          <label className="field">q (modulus)<select value={q} onChange={(e) => { setQ(+e.target.value); setTries(null); }}><option>17</option><option>97</option><option>257</option><option>3329</option></select></label>
          <label className="field">k (module rank)<select value={k} onChange={(e) => { setK(+e.target.value); setTries(null); }}><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
          <label className="field">η (noise size)<select value={eta} onChange={(e) => { setEta(+e.target.value); setTries(null); }}><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
          <button className="btn" type="button" onClick={() => setSeed(seed + 1)}>New random keys</button>
        </div>
        <fieldset style={{ border: "1px solid var(--line)", borderRadius: 8, padding: "8px 12px", margin: "0 0 12px" }}>
          <legend className="note">Message bits (press to flip)</legend>
          <div className="seg">{msg.map((b, i) => <button key={i} type="button" className="btn" aria-pressed={b === 1} aria-label={`Bit ${i + 1}: ${b}`} onClick={() => setBits(msg.map((x, j) => (j === i ? 1 - x : x)))}>{b}</button>)}</div>
        </fieldset>

        <h3>Key generation: t = A·s + e</h3>
        <p className="note">A is public and random. s and e are small. Publishing t reveals nothing useful unless the noise e can be removed, and that is the hard problem (Module-LWE).</p>
        <div className="tablewrap"><table className="dtable steps"><tbody>
          <tr><th scope="row">s (secret)</th><td className="mono">{run.keys.s.map((x) => `[${fmtPoly(x, q, true)}]`).join("  ")}</td></tr>
          <tr><th scope="row">e (error)</th><td className="mono">{run.keys.e.map((x) => `[${fmtPoly(x, q, true)}]`).join("  ")}</td></tr>
          <tr><th scope="row">t (public)</th><td className="mono">{run.keys.t.map((x) => `[${fmtPoly(x, q)}]`).join("  ")}</td></tr>
        </tbody></table></div>

        <h3>Encrypt, then decrypt</h3>
        <p className="note">Each message bit becomes 0 or ⌈q/2⌋ = {Math.round(q / 2)}. Decryption computes v − sᵀu, which equals the message plus noise, and rounds each coefficient to the nearer of 0 and {Math.round(q / 2)}.</p>
        <div className="tablewrap"><table className="dtable"><caption className="sr">Per coefficient: message bit, recovered value, noise and decoded bit</caption>
          <thead><tr><th scope="col">Coefficient</th>{msg.map((_, i) => <th scope="col" className="n" key={i}>{i}</th>)}</tr></thead>
          <tbody>
            <tr><th scope="row">message bit</th>{msg.map((b, i) => <td className="n" key={i}>{b}</td>)}</tr>
            <tr><th scope="row">v − sᵀu</th>{run.d.raw.map((x, i) => <td className="n" key={i}>{x}</td>)}</tr>
            <tr><th scope="row">noise</th>{run.d.noise.map((x, i) => <td className="n" key={i} style={Math.abs(x) >= limit ? { color: "var(--red)", fontWeight: 700 } : undefined}>{x}</td>)}</tr>
            <tr><th scope="row">decoded bit</th>{run.d.bits.map((b, i) => <td className="n" key={i} style={b !== msg[i] ? { color: "var(--red)", fontWeight: 700 } : undefined}>{b}</td>)}</tr>
          </tbody></table></div>
        <div className="stats" aria-label="Noise budget">
          <div className="stat"><b>{maxNoise}</b><span>largest |noise| in this run</span></div>
          <div className="stat"><b>{limit.toFixed(2)}</b><span>limit q/4: noise must stay below it</span></div>
          <div className="stat"><b style={{ color: ok ? "var(--green)" : "var(--red)" }}>{ok ? "correct" : "wrong"}</b><span>{ok ? "every bit decoded" : `${run.d.bits.filter((b, i) => b !== msg[i]).length} bit(s) decoded wrongly`}</span></div>
        </div>
        <p role="status" aria-live="polite">{ok ? <span className="ok">Decryption recovered the message.</span> : <span className="err">Decryption failed: the noise reached q/4 and a bit flipped. Real ML-KEM chooses n = 256, q = 3329 and η so that this failure is negligibly rare; this toy has no such margin.</span>}</p>
        <div className="row"><button className="btn" type="button" onClick={trial}>Try 200 random key and message pairs</button>
          {tries && <span role="status" aria-live="polite">{tries.fails} of {tries.total} failed with these parameters.</span>}</div>
        <p className="note">Loose worst case for the noise term: 2·k·n·η² + η = {worst}. When it is below q/4 = {limit.toFixed(1)} decryption can never fail; above it, failures are possible but rare. Try q = 17 with η = 3 or 4 and watch it break.</p>
      </div>
      <PolyLab />
      <div className="lab" data-hue="pink">
        <h3>The real parameter sets (FIPS 203)</h3>
        <div className="tablewrap"><table className="dtable"><caption className="sr">ML-KEM parameter sets and sizes in bytes</caption>
          <thead><tr><th scope="col">Set</th><th scope="col" className="n">k</th><th scope="col" className="n">η₁</th><th scope="col" className="n">η₂</th><th scope="col" className="n">d_u</th><th scope="col" className="n">d_v</th><th scope="col" className="n">Public key</th><th scope="col" className="n">Private key</th><th scope="col" className="n">Ciphertext</th></tr></thead>
          <tbody>{ML_KEM_SETS.map((s) => <tr key={s.name}><th scope="row">{s.name}</th><td className="n">{s.k}</td><td className="n">{s.eta1}</td><td className="n">{s.eta2}</td><td className="n">{s.du}</td><td className="n">{s.dv}</td><td className="n">{s.ek}</td><td className="n">{s.dk}</td><td className="n">{s.ct}</td></tr>)}</tbody></table></div>
        <p className="note">All three use n = 256, q = 3329 and a 32-byte shared secret. Sizes are in bytes, from FIPS 203. For comparison, an X25519 public key is 32 bytes.</p>
      </div>
    </>
  );
}
