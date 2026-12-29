"use client";
import { useMemo, useState } from "react";
import { attack, blocksToText, decryptNumber, encryptNumber, makeKey, signNumber, textToBlocks, verifyNumber } from "@/engines/rsa";
import { isPrime } from "@/engines/number-theory";
import { errOf, parseBig, unwrap } from "./useBig";

function randomPrime(bits: number): bigint {
  for (;;) {
    const buf = new Uint32Array(2);
    crypto.getRandomValues(buf);
    let v = (BigInt(buf[0]) << 32n) | BigInt(buf[1]);
    v &= (1n << BigInt(bits)) - 1n;
    v |= (1n << BigInt(bits - 1)) | 1n; // exactly `bits` bits, odd
    if (isPrime(v)) return v;
  }
}

const fmt = (x: bigint) => x.toString();

export function RsaLab() {
  const [p, setP] = useState("61"), [q, setQ] = useState("53"), [e, setE] = useState("17");
  const pp = parseBig(p, { min: 2n, max: 10n ** 12n, label: "p" }), pq = parseBig(q, { min: 2n, max: 10n ** 12n, label: "q" }), pe = parseBig(e, { min: 2n, label: "e" });
  const inputErr = errOf(pp, pq, pe);
  const key = useMemo(() => { const a = unwrap(pp), b = unwrap(pq), c = unwrap(pe); return a !== null && b !== null && c !== null ? makeKey(a, b, c) : null; }, [pp, pq, pe]);
  const k = key && key.ok ? key.key : null;

  const [message, setMessage] = useState("Hi");
  const [mode, setMode] = useState<"text" | "number">("text");
  const [tamper, setTamper] = useState(false);

  const enc = useMemo(() => {
    if (!k) return null;
    if (mode === "number") {
      const m = parseBig(message, { min: 0n, label: "Message" });
      if ("error" in m) return { error: m.error };
      if (m.v >= k.n) return { error: `The message must be smaller than n = ${k.n}.` };
      const c = encryptNumber(m.v, k);
      return { blocks: [m.v], cipher: [c], plain: [decryptNumber(c, k)], text: null as string | null };
    }
    const t = textToBlocks(message, k.n);
    if ("error" in t) return { error: t.error };
    const cipher = t.blocks.map((b) => encryptNumber(b, k));
    const plain = cipher.map((c) => decryptNumber(c, k));
    return { blocks: t.blocks, cipher, plain, text: blocksToText(plain) as string | null };
  }, [k, message, mode]);

  const sig = useMemo(() => {
    if (!k || !enc || "error" in enc || enc.blocks.length === 0) return null;
    const m = enc.blocks[0];
    const s = signNumber(m, k);
    const shown = tamper ? m + 1n : m;
    return { m, s, ok: verifyNumber(s, mod(shown, k.n), k), shown };
  }, [k, enc, tamper]);
  function mod(a: bigint, n: bigint) { return ((a % n) + n) % n; }

  const atk = useMemo(() => (k ? attack(k.n, k.e) : null), [k]);

  const [bits, setBits] = useState(16);
  const [big, setBig] = useState<null | { p: bigint; q: bigint; r: ReturnType<typeof attack>; ms: number }>(null);
  const generate = () => {
    const a = randomPrime(bits);
    let b = randomPrime(bits);
    while (b === a) b = randomPrime(bits);
    const t0 = performance.now();
    const r = attack(a * b, 65537n);
    setBig({ p: a, q: b, r, ms: performance.now() - t0 });
  };

  return (
    <div className="lab" data-hue="violet">
      <h3>RSA laboratory (toy numbers)</h3>
      <p className="note">Defaults are the classic example: p = 61, q = 53, e = 17. Change anything; every value below recomputes.</p>
      <div className="row">
        <label className="field">prime p<input inputMode="numeric" value={p} onChange={(x) => setP(x.target.value)} style={{ width: 130 }} aria-invalid={"error" in pp || undefined} /></label>
        <label className="field">prime q<input inputMode="numeric" value={q} onChange={(x) => setQ(x.target.value)} style={{ width: 130 }} aria-invalid={"error" in pq || undefined} /></label>
        <label className="field">public exponent e<input inputMode="numeric" value={e} onChange={(x) => setE(x.target.value)} style={{ width: 130 }} aria-invalid={"error" in pe || undefined} /></label>
      </div>
      {inputErr && <p className="err" role="alert">{inputErr}</p>}
      {key && !key.ok && <p className="err" role="alert">{key.error}</p>}
      {k && (
        <>
          <div className="stats" aria-label="Key values">
            <div className="stat"><b>{fmt(k.n)}</b><span>n = p × q (public)</span></div>
            <div className="stat"><b>{fmt(k.phi)}</b><span>φ(n) = (p−1)(q−1) (secret)</span></div>
            <div className="stat"><b>{fmt(k.e)}</b><span>e (public)</span></div>
            <div className="stat"><b>{fmt(k.d)}</b><span>d = e⁻¹ mod φ(n) (secret)</span></div>
          </div>
          <p className="note">Check: e × d = {fmt(k.e * k.d)} = {fmt((k.e * k.d - 1n) / k.phi)} × {fmt(k.phi)} + 1, so e·d ≡ 1 (mod φ(n)).</p>

          <h3>Encrypt and decrypt</h3>
          <div className="row">
            <div className="seg" role="group" aria-label="Message type"><button type="button" className="btn" aria-pressed={mode === "text"} onClick={() => { setMode("text"); setMessage("Hi"); }}>Text</button><button type="button" className="btn" aria-pressed={mode === "number"} onClick={() => { setMode("number"); setMessage("65"); }}>Number</button></div>
            <label className="field" style={{ flex: "1 1 240px" }}>{mode === "text" ? "Message (each character is encrypted separately)" : "Message m, a number below n"}<input value={message} onChange={(x) => setMessage(x.target.value)} /></label>
          </div>
          {enc && "error" in enc && <p className="err" role="alert">{enc.error}</p>}
          {enc && !("error" in enc) && (
            <div className="tablewrap"><table className="dtable steps"><caption className="sr">Each block encrypted and decrypted</caption>
              <thead><tr><th scope="col" className="n">m</th><th scope="col" className="n">c = m^e mod n</th><th scope="col" className="n">c^d mod n</th></tr></thead>
              <tbody>{enc.blocks.slice(0, 12).map((m, i) => <tr key={i}><td className="n">{fmt(m)}</td><td className="n">{fmt(enc.cipher[i])}</td><td className="n">{fmt(enc.plain[i])}</td></tr>)}</tbody></table>
              {enc.blocks.length > 12 && <p className="note">First 12 of {enc.blocks.length} blocks shown.</p>}
              {enc.text !== null && <p>Decrypted text: <b className="mono" style={{ color: enc.text === message ? "var(--green)" : "var(--red)" }}>{enc.text}</b></p>}
            </div>
          )}

          <h3>Sign and verify</h3>
          {sig && (
            <>
              <p>Signature of m = {fmt(sig.m)}: s = m^d mod n = <b className="mono">{fmt(sig.s)}</b>. Verify: s^e mod n = <b className="mono">{fmt(encryptNumber(sig.s, k))}</b>, compared with {fmt(mod(sig.shown, k.n))}.</p>
              <div className="row"><button className="btn" type="button" aria-pressed={tamper} onClick={() => setTamper(!tamper)}>{tamper ? "Message changed by 1: tampering" : "Change the message by 1 after signing"}</button>
                <span role="status" aria-live="polite" className={sig.ok ? "ok" : "err"}>{sig.ok ? "Signature verifies." : "Signature does not verify."}</span></div>
            </>
          )}

          <h3 id="attack">Break it</h3>
          {atk && (atk.broken
            ? <p className="callout">Factoring n = {fmt(k.n)} took <b>{atk.tries}</b> trial divisions and gave p = {fmt(atk.p!)}, q = {fmt(atk.q!)}. From those, φ(n) = {fmt(atk.phi!)} and the private exponent d = <b>{fmt(atk.d!)}</b> follow immediately. That is the whole attack, and it is why real keys use primes of 1024 bits or more.</p>
            : <p className="callout">Trial division did not factor n within the limit.</p>)}
          <h3>Watch the cost of breaking it grow</h3>
          <div className="row">
            <label className="field">Prime size: {bits} bits<input type="range" min={8} max={24} value={bits} onChange={(x) => setBits(+x.target.value)} /></label>
            <button className="btn" type="button" data-primary="true" onClick={generate}>Generate random primes and factor n</button>
          </div>
          {big && (
            <p role="status" aria-live="polite">p and q have {bits} bits, so n has about {bits * 2} bits: <span className="mono">{fmt(big.p * big.q)}</span>. {big.r.broken ? <>Trial division found the factors after <b>{big.r.tries.toLocaleString("en-US")}</b> divisions in {big.ms.toFixed(1)} ms.</> : <>Not factored within {big.r.tries.toLocaleString("en-US")} divisions.</>} Each extra bit in p and q roughly doubles that number. Real RSA-2048 has 1024-bit primes, and this method would never finish; the best known classical attacks are still far beyond reach, which is the security RSA relies on.</p>
          )}
        </>
      )}
    </div>
  );
}
