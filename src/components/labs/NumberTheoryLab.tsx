"use client";
import { useMemo, useState } from "react";
import { crt, factorize, gcdSteps, extGcd, isPrime, mod, modInverse, modPowSteps, totient } from "@/engines/number-theory";
import { errOf, parseBig, unwrap } from "./useBig";

const TABS = [
  ["euclid", "Euclid and gcd"], ["modpow", "Modular exponentiation"], ["primes", "Primes and totient"], ["crt", "Chinese remainder"],
] as const;
type Tab = (typeof TABS)[number][0];

function Num({ label, value, set, error }: { label: string; value: string; set: (v: string) => void; error?: boolean }) {
  return <label className="field">{label}<input inputMode="numeric" value={value} onChange={(e) => set(e.target.value)} aria-invalid={error || undefined} style={{ width: 170 }} /></label>;
}

function Euclid() {
  const [a, setA] = useState("1071"), [b, setB] = useState("462");
  const pa = parseBig(a, { min: 0n, label: "a" }), pb = parseBig(b, { min: 0n, label: "b" });
  const err = errOf(pa, pb);
  const av = unwrap(pa), bv = unwrap(pb);
  const res = useMemo(() => (av !== null && bv !== null && !(av === 0n && bv === 0n) ? { s: gcdSteps(av, bv), e: extGcd(av, bv) } : null), [av, bv]);
  return (
    <div>
      <div className="row"><Num label="a" value={a} set={setA} error={"error" in pa} /><Num label="b" value={b} set={setB} error={"error" in pb} /></div>
      {err && <p className="err" role="alert">{err}</p>}
      {res && (
        <>
          <p>gcd({a.trim()}, {b.trim()}) = <b className="mono" style={{ color: "var(--green)" }}>{String(res.s.g)}</b>. Bézout: <span className="mono">{a.trim()}·({String(res.e.x)}) + {b.trim()}·({String(res.e.y)}) = {String(res.e.g)}</span>
            {" "}— check: {String(av! * res.e.x + bv! * res.e.y)}.</p>
          {res.s.g === 1n && bv! > 1n && <p>a and b are coprime, so a⁻¹ mod b = <b className="mono">{String(mod(res.e.x, bv!))}</b>.</p>}
          <div className="tablewrap"><table className="dtable steps"><caption className="sr">Euclidean algorithm steps</caption>
            <thead><tr><th scope="col" className="n">a</th><th scope="col" className="n">b</th><th scope="col" className="n">quotient</th><th scope="col" className="n">remainder</th></tr></thead>
            <tbody>{res.s.rows.map((r, i) => <tr key={i}><td className="n">{String(r.a)}</td><td className="n">{String(r.b)}</td><td className="n">{String(r.q)}</td><td className="n">{String(r.r)}</td></tr>)}</tbody></table></div>
          <p className="note">{res.s.rows.length} division{res.s.rows.length === 1 ? "" : "s"}. The pair shrinks until the remainder is 0; the last non-zero value is the gcd.</p>
        </>
      )}
    </div>
  );
}

function ModPow() {
  const [a, setA] = useState("4"), [e, setE] = useState("13"), [n, setN] = useState("497");
  const pa = parseBig(a, { label: "base" }), pe = parseBig(e, { min: 0n, label: "exponent" }), pn = parseBig(n, { min: 2n, label: "modulus" });
  const err = errOf(pa, pe, pn);
  const av = unwrap(pa), ev = unwrap(pe), nv = unwrap(pn);
  const res = useMemo(() => (av !== null && ev !== null && nv !== null ? modPowSteps(av, ev, nv) : null), [av, ev, nv]);
  return (
    <div>
      <div className="row"><Num label="base a" value={a} set={setA} error={"error" in pa} /><Num label="exponent e" value={e} set={setE} error={"error" in pe} /><Num label="modulus n" value={n} set={setN} error={"error" in pn} /></div>
      {err && <p className="err" role="alert">{err}</p>}
      {res && ev !== null && (
        <>
          <p>{a.trim()}^{e.trim()} mod {n.trim()} = <b className="mono" style={{ color: "var(--green)" }}>{String(res.value)}</b>. The exponent in binary is <span className="mono">{ev.toString(2)}</span>, so this took {res.rows.length} squarings and {res.rows.filter((r) => r.bit).length} multiplications, not {String(ev > 0n ? ev - 1n : 0n)}.</p>
          <div className="tablewrap"><table className="dtable steps"><caption className="sr">Square and multiply steps, lowest bit first</caption>
            <thead><tr><th scope="col" className="n">bit</th><th scope="col" className="n">a^(2^i) mod n</th><th scope="col" className="n">multiply?</th><th scope="col" className="n">result so far</th></tr></thead>
            <tbody>{res.rows.map((r, i) => <tr key={i}><td className="n">{r.bit}</td><td className="n">{String(r.base)}</td><td className="n">{r.bit ? "yes" : "no"}</td><td className="n">{String(r.result)}</td></tr>)}</tbody></table></div>
        </>
      )}
    </div>
  );
}

export function ModularCalculator() {
  const [op, setOp] = useState("mul");
  const [a, setA] = useState("123"), [b, setB] = useState("456"), [n, setN] = useState("789");
  const pa = parseBig(a, { label: "a" }), pb = parseBig(b, { label: "b" }), pn = parseBig(n, { min: 2n, label: "modulus n" });
  const err = errOf(pa, pb, pn);
  const av = unwrap(pa), bv = unwrap(pb), nv = unwrap(pn);
  let out = "";
  if (av !== null && bv !== null && nv !== null) {
    if (op === "add") out = `${mod(av + bv, nv)}`;
    else if (op === "sub") out = `${mod(av - bv, nv)}`;
    else if (op === "mul") out = `${mod(av * bv, nv)}`;
    else if (op === "pow") out = bv < 0n ? "exponent must be 0 or more" : `${modPowSteps(av, bv, nv).value}`;
    else if (op === "inv") { const inv = modInverse(av, nv); out = inv === null ? `none: gcd(${a.trim()}, ${n.trim()}) is not 1` : `${inv}`; }
  }
  const tex: Record<string, string> = { add: "a + b", sub: "a − b", mul: "a × b", pow: "a ^ b", inv: "a⁻¹" };
  return (
    <div className="lab" data-hue="green">
      <h3>Modular arithmetic calculator</h3>
      <div className="row">
        <label className="field">Operation<select value={op} onChange={(e) => setOp(e.target.value)}><option value="add">add</option><option value="sub">subtract</option><option value="mul">multiply</option><option value="pow">power</option><option value="inv">inverse of a</option></select></label>
        <Num label="a" value={a} set={setA} error={"error" in pa} />
        {op !== "inv" && <Num label={op === "pow" ? "exponent b" : "b"} value={b} set={setB} error={"error" in pb} />}
        <Num label="modulus n" value={n} set={setN} error={"error" in pn} />
      </div>
      {err && op !== "inv" && <p className="err" role="alert">{err}</p>}
      {err && op === "inv" && ("error" in pa || "error" in pn) && <p className="err" role="alert">{errOf(pa, pn)}</p>}
      {out && <p role="status" aria-live="polite">{tex[op]} mod {n.trim()} = <b className="mono" style={{ color: "var(--green)" }}>{out}</b> {(op === "add" || op === "sub" || op === "mul") && <span className="note">(the result is always reduced to 0 … n−1, even when a − b is negative)</span>}</p>}
    </div>
  );
}

function Primes() {
  const [x, setX] = useState("3233");
  const px = parseBig(x, { min: 1n, max: 10n ** 18n, label: "n" });
  const v = unwrap(px);
  const info = useMemo(() => (v === null ? null : { prime: isPrime(v), f: factorize(v), phi: totient(v) }), [v]);
  return (
    <div>
      <div className="row"><Num label="n (up to 10^18)" value={x} set={setX} error={"error" in px} /></div>
      {"error" in px && <p className="err" role="alert">{px.error}</p>}
      {info && v !== null && (
        <>
          <p>{x.trim()} is <b>{info.prime ? "prime" : v < 2n ? "neither prime nor composite" : "composite"}</b> (Miller-Rabin{info.f.complete ? ", confirmed by trial division" : ""}).</p>
          {v > 1n && <p>Prime factorization: <span className="mono">{info.f.complete ? [...info.f.factors.reduce((m, f) => m.set(f, (m.get(f) ?? 0) + 1), new Map<bigint, number>())].map(([p, k]) => (k > 1 ? `${p}^${k}` : `${p}`)).join(" × ") || "1" : "not finished within 5 million trial divisions"}</span> ({info.f.tries} divisions tried).</p>}
          {info.f.complete && <p>Euler's totient φ({x.trim()}) = <b className="mono" style={{ color: "var(--green)" }}>{String(info.phi)}</b>: the count of numbers from 1 to n that share no factor with n.</p>}
        </>
      )}
    </div>
  );
}

function Crt() {
  const [text, setText] = useState("2 mod 3\n3 mod 5\n2 mod 7");
  const rows = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const parsed = rows.map((l) => { const m = /^(-?\d+)\s*(?:mod|%)\s*(\d+)$/i.exec(l); return m ? { r: BigInt(m[1]), m: BigInt(m[2]) } : null; });
  const bad = parsed.some((p) => p === null || p.m < 2n);
  const sol = !bad && parsed.length > 0 ? crt(parsed.map((p) => mod(p!.r, p!.m)), parsed.map((p) => p!.m)) : null;
  return (
    <div>
      <label className="field">One congruence per line, as “remainder mod modulus”
        <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} style={{ width: "min(360px, 100%)" }} aria-invalid={bad || undefined} />
      </label>
      {bad && <p className="err" role="alert">Each line must look like “2 mod 3”, with a modulus of at least 2.</p>}
      {!bad && parsed.length > 0 && (sol ? <p>x ≡ <b className="mono" style={{ color: "var(--green)" }}>{String(sol.x)}</b> (mod {String(sol.modulus)}). Every solution is this plus a multiple of {String(sol.modulus)}.</p> : <p className="err">The moduli are not pairwise coprime, so this method does not apply.</p>)}
      <p className="note">The classic example: x ≡ 2 (mod 3), x ≡ 3 (mod 5), x ≡ 2 (mod 7) gives 23, from the Sunzi Suanjing.</p>
    </div>
  );
}

export function NumberTheoryLab({ initial = "euclid", only }: { initial?: Tab; only?: Tab }) {
  const [tab, setTab] = useState<Tab>(only ?? initial);
  const tabs = only ? TABS.filter((t) => t[0] === only) : TABS;
  return (
    <div className="lab" data-hue="green">
      <h3>Number theory laboratory</h3>
      {tabs.length > 1 && <div className="seg" role="group" aria-label="Choose a tool" style={{ marginBottom: 12 }}>{tabs.map(([id, name]) => <button key={id} type="button" className="btn" aria-pressed={tab === id} onClick={() => setTab(id)}>{name}</button>)}</div>}
      {tab === "euclid" && <Euclid />}
      {tab === "modpow" && <ModPow />}
      {tab === "primes" && <Primes />}
      {tab === "crt" && <Crt />}
    </div>
  );
}
