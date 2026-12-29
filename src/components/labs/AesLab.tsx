"use client";
import { useMemo, useState } from "react";
import { SBOX, encrypt, fromHex, gfMul, toHex } from "@/engines/aes";

const FIPS_PLAIN = "3243f6a8885a308d313198a2e0370734";
const FIPS_KEY = "2b7e151628aed2a6abf7158809cf4f3c";
const C_PLAIN = "00112233445566778899aabbccddeeff";
const C_KEY = "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";
// Published results in FIPS 197: Appendix B and Appendix C.1, C.2 and C.3.
const VECTORS: { name: string; bits: number; plain: string; key: string; cipher: string }[] = [
  { name: "Appendix B", bits: 128, plain: FIPS_PLAIN, key: FIPS_KEY, cipher: "3925841d02dc09fbdc118597196a0b32" },
  { name: "Appendix C.1", bits: 128, plain: C_PLAIN, key: C_KEY.slice(0, 32), cipher: "69c4e0d86a7b0430d8cdb78070b4c55a" },
  { name: "Appendix C.2", bits: 192, plain: C_PLAIN, key: C_KEY.slice(0, 48), cipher: "dda97ca4864cdfe06eaf70a0ec0d7191" },
  { name: "Appendix C.3", bits: 256, plain: C_PLAIN, key: C_KEY, cipher: "8ea2b7ca516745bfeafc49904b496089" },
];
const h2 = (b: number) => b.toString(16).padStart(2, "0");

function Matrix({ bytes, prev, label }: { bytes: number[]; prev?: number[]; label: string }) {
  return (
    <table className="dtable" style={{ width: "auto", fontFamily: "var(--mono)" }} aria-label={label}>
      <tbody>
        {[0, 1, 2, 3].map((r) => (
          <tr key={r}>{[0, 1, 2, 3].map((c) => {
            const i = r + 4 * c, changed = prev && prev[i] !== bytes[i];
            return <td key={c} style={{ padding: "6px 9px", textAlign: "center", background: changed ? "var(--surface2)" : undefined, color: changed ? "var(--amber)" : undefined, fontWeight: changed ? 700 : 400 }}>{h2(bytes[i])}</td>;
          })}</tr>
        ))}
      </tbody>
    </table>
  );
}

const popcount = (a: number[], b: number[]) => a.reduce((s, x, i) => { let d = x ^ b[i], c = 0; while (d) { c += d & 1; d >>= 1; } return s + c; }, 0);

export function AesLab() {
  const [keyBits, setKeyBits] = useState(128);
  const [plain, setPlain] = useState(FIPS_PLAIN);
  const [key, setKey] = useState(FIPS_KEY);
  const [step, setStep] = useState(0);
  const klen = keyBits / 8;
  const pb = fromHex(plain, 16), kb = fromHex(key, klen);
  const res = useMemo(() => (pb && kb ? encrypt(pb, kb) : null), [plain, key, keyBits]); // eslint-disable-line react-hooks/exhaustive-deps
  const trace = res?.trace ?? [];
  const s = Math.min(step, Math.max(trace.length - 1, 0));
  const cur = trace[s], prev = s > 0 ? trace[s - 1].state : undefined;

  const aval = useMemo(() => {
    if (!pb || !kb || !res) return null;
    const flipped = pb.slice(); flipped[0] ^= 1;
    const other = encrypt(flipped, kb).cipher;
    return popcount(res.cipher, other);
  }, [pb, kb, res]);

  const [sx, setSx] = useState(0x53);
  const [ga, setGa] = useState("57"), [gb, setGb] = useState("83");
  const gaN = /^[0-9a-f]{1,2}$/i.test(ga.trim()) ? parseInt(ga, 16) : null, gbN = /^[0-9a-f]{1,2}$/i.test(gb.trim()) ? parseInt(gb, 16) : null;

  const known = VECTORS.find((v) => v.bits === keyBits && v.plain === plain.trim().toLowerCase() && v.key === key.trim().toLowerCase());

  return (
    <div className="lab" data-hue="violet">
      <h3>AES laboratory (one block)</h3>
      <div className="row">
        <label className="field">Key size<select value={keyBits} onChange={(e) => { const b = +e.target.value; setKeyBits(b); setKey(C_KEY.slice(0, b / 4)); setPlain(C_PLAIN); setStep(0); }}>
          <option value={128}>AES-128 (10 rounds)</option><option value={192}>AES-192 (12 rounds)</option><option value={256}>AES-256 (14 rounds)</option></select></label>
        <button className="btn" type="button" onClick={() => { setKeyBits(128); setPlain(FIPS_PLAIN); setKey(FIPS_KEY); setStep(0); }}>Load the FIPS 197 Appendix B example</button>
      </div>
      <div className="row">
        <label className="field" style={{ flex: "1 1 320px" }}>Plaintext block (32 hex digits = 16 bytes)<input value={plain} onChange={(e) => { setPlain(e.target.value); setStep(0); }} aria-invalid={!pb || undefined} spellCheck={false} /></label>
        <label className="field" style={{ flex: "1 1 320px" }}>Key ({klen * 2} hex digits = {klen} bytes)<input value={key} onChange={(e) => { setKey(e.target.value); setStep(0); }} aria-invalid={!kb || undefined} spellCheck={false} /></label>
      </div>
      {!pb && <p className="err" role="alert">The plaintext must be exactly 32 hexadecimal digits (0 to 9, a to f).</p>}
      {!kb && <p className="err" role="alert">The key must be exactly {klen * 2} hexadecimal digits for AES-{keyBits}.</p>}

      {res && cur && (
        <>
          <p>Ciphertext: <b className="mono" style={{ color: "var(--green)", overflowWrap: "anywhere" }}>{toHex(res.cipher)}</b> {known && (toHex(res.cipher) === known.cipher ? <span className="ok">— matches the published FIPS 197 value ({known.name}).</span> : <span className="err">— does NOT match FIPS 197 ({known.name}).</span>)}</p>
          <div className="sidebyside">
            <div><h3 style={{ marginTop: 0 }}>Step {s + 1} of {trace.length}: {cur.op}{cur.round > 0 ? `, round ${cur.round}` : cur.op === "AddRoundKey" ? ", round 0" : ""}</h3>
              <Matrix bytes={cur.state} prev={prev} label={`State after ${cur.op}, hexadecimal, 4 by 4`} />
              <p className="note">The state fills the matrix down the columns. Amber bytes changed in this step.</p></div>
            {cur.key && <div><h3 style={{ marginTop: 0 }}>Round key used</h3><Matrix bytes={cur.key} label="Round key, hexadecimal, 4 by 4" /></div>}
          </div>
          <p className="note" role="status" aria-live="polite">{{
            input: "The plaintext, loaded into the state.", AddRoundKey: "Each state byte is XORed with the matching round key byte.",
            SubBytes: "Every byte is replaced through the S-box (the inverse in GF(2⁸), then an affine map).", ShiftRows: "Row 0 stays; row 1 rotates left by 1, row 2 by 2, row 3 by 3.",
            MixColumns: "Each column is multiplied by a fixed matrix over GF(2⁸).",
          }[cur.op]}</p>
          <div className="row">
            <button className="btn" type="button" onClick={() => setStep(Math.max(0, s - 1))} disabled={s === 0}>Step back</button>
            <button className="btn" type="button" data-primary="true" onClick={() => setStep(Math.min(trace.length - 1, s + 1))} disabled={s >= trace.length - 1}>Step</button>
            <button className="btn" type="button" onClick={() => setStep(trace.length - 1)} disabled={s >= trace.length - 1}>Finish</button>
            <button className="btn" type="button" onClick={() => setStep(0)}>Restart</button>
          </div>
          {aval !== null && <p>Avalanche: flipping <b>one bit</b> of the plaintext changes <b>{aval} of 128</b> ciphertext bits (about half is expected, 64).</p>}
          <details><summary style={{ cursor: "pointer", minHeight: 44, display: "flex", alignItems: "center" }}>Round keys ({res.roundKeys.length})</summary>
            <ul className="plain mono" style={{ fontSize: 13 }}>{res.roundKeys.map((k, i) => <li key={i}>round {i}: {toHex(k)}</li>)}</ul></details>
        </>
      )}

      <h3>S-box inspector</h3>
      <div className="row"><label className="field">Input byte (hex)<input value={h2(sx)} onChange={(e) => { const v = e.target.value.trim(); if (/^[0-9a-f]{1,2}$/i.test(v)) setSx(parseInt(v, 16)); }} style={{ width: 90 }} /></label>
        <p style={{ margin: 0 }}>S({h2(sx)}) = <b className="mono" style={{ color: "var(--green)" }}>{h2(SBOX[sx])}</b> <span className="note">(binary {sx.toString(2).padStart(8, "0")} → {SBOX[sx].toString(2).padStart(8, "0")})</span></p></div>
      <div className="tablewrap"><table className="dtable sbox" style={{ fontFamily: "var(--mono)", fontSize: 12 }}><caption className="sr">The full S-box: rows are the high nibble of the input, columns the low nibble</caption>
        <thead><tr><td><span className="sr">high digit down, low digit across</span></td>{Array.from({ length: 16 }, (_, c) => <th scope="col" key={c} className="n">{c.toString(16)}</th>)}</tr></thead>
        <tbody>{Array.from({ length: 16 }, (_, r) => <tr key={r}><th scope="row">{r.toString(16)}</th>{Array.from({ length: 16 }, (_, c) => { const x = r * 16 + c; return <td key={c} className="n" style={{ padding: "3px 5px", background: x === sx ? "var(--hue)" : undefined, color: x === sx ? "var(--on-hue)" : undefined, fontWeight: x === sx ? 700 : 400 }}>{h2(SBOX[x])}</td>; })}</tr>)}</tbody></table></div>

      <h3>GF(2⁸) multiplier</h3>
      <div className="row">
        <label className="field">a (hex)<input value={ga} onChange={(e) => setGa(e.target.value)} style={{ width: 90 }} aria-invalid={gaN === null || undefined} /></label>
        <label className="field">b (hex)<input value={gb} onChange={(e) => setGb(e.target.value)} style={{ width: 90 }} aria-invalid={gbN === null || undefined} /></label>
      </div>
      {gaN !== null && gbN !== null ? <p role="status" aria-live="polite">{h2(gaN)} • {h2(gbN)} = <b className="mono" style={{ color: "var(--green)" }}>{h2(gfMul(gaN, gbN))}</b> in GF(2⁸) (modulo x⁸ + x⁴ + x³ + x + 1). {gaN === 0x57 && gbN === 0x83 ? "This is the worked example in FIPS 197: {57}•{83} = {c1}." : ""}</p> : <p className="err" role="alert">Enter one or two hexadecimal digits in each box.</p>}
      <p className="note">Educational implementation: one block, not constant-time, with lookup tables a real system would avoid. Never use it to protect data.</p>
    </div>
  );
}
