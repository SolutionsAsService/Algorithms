// A toy module-lattice encryption scheme in the shape of ML-KEM's inner encryption (K-PKE), with tiny,
// editable parameters. It shows the ring R_q = Z_q[X]/(X^n + 1), the noise, and why decryption works.
// It is NOT ML-KEM (FIPS 203) and it is NOT secure: the real scheme uses n = 256, q = 3329, the number
// theoretic transform, compression, and the Fujisaki-Okamoto transform that turns it into a KEM.

export type Poly = number[]; // coefficients of 1, X, ..., X^(n-1), each in [0, q)

export interface Params { n: number; q: number; k: number; eta: number }

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const mod = (a: number, q: number) => ((a % q) + q) % q;

export const zero = (n: number): Poly => new Array(n).fill(0);

// region:polyRing
function polyAdd(a: Poly, b: Poly, q: number): Poly {
  return a.map((x, i) => mod(x + b[i], q));
}

function polySub(a: Poly, b: Poly, q: number): Poly {
  return a.map((x, i) => mod(x - b[i], q));
}

function polyMul(a: Poly, b: Poly, q: number): Poly {
  // schoolbook product in Z_q[X] / (X^n + 1): X^n = -1, so terms that run past X^(n-1) wrap around with a sign flip
  const n = a.length;
  const out = zero(n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const k = i + j;
      if (k < n) out[k] = mod(out[k] + a[i] * b[j], q);
      else out[k - n] = mod(out[k - n] - a[i] * b[j], q); // wrap with a minus sign
    }
  }
  return out;
}
// endregion

export { polyAdd, polySub, polyMul };

/** Centred binomial noise: sum of eta coin flips minus sum of eta coin flips, so values lie in [-eta, eta]. */
export function noisePoly(n: number, eta: number, q: number, r: () => number): Poly {
  return Array.from({ length: n }, () => {
    let v = 0;
    for (let i = 0; i < eta; i++) v += (r() < 0.5 ? 1 : 0) - (r() < 0.5 ? 1 : 0);
    return mod(v, q);
  });
}

export const uniformPoly = (n: number, q: number, r: () => number): Poly => Array.from({ length: n }, () => Math.floor(r() * q));

/** Representative in (-q/2, q/2], to read noise as a small signed number. */
export const centred = (x: number, q: number) => (x > q / 2 ? x - q : x);

export interface ToyKeys { A: Poly[][]; s: Poly[]; e: Poly[]; t: Poly[] }

export function matVec(A: Poly[][], v: Poly[], q: number, transpose = false): Poly[] {
  const k = A.length;
  const n = v[0].length;
  const out: Poly[] = [];
  for (let i = 0; i < k; i++) {
    let acc = zero(n);
    for (let j = 0; j < k; j++) acc = polyAdd(acc, polyMul(transpose ? A[j][i] : A[i][j], v[j], q), q);
    out.push(acc);
  }
  return out;
}

export const dot = (a: Poly[], b: Poly[], q: number): Poly => a.reduce((acc, p, i) => polyAdd(acc, polyMul(p, b[i], q), q), zero(a[0].length));

// region:toyKeygen
function keyGen(p: Params, seed: number, overrides?: { s?: Poly[]; e?: Poly[] }): ToyKeys {
  const r = rng(seed);
  const A = Array.from({ length: p.k }, () => Array.from({ length: p.k }, () => uniformPoly(p.n, p.q, r)));
  const s = overrides?.s ?? Array.from({ length: p.k }, () => noisePoly(p.n, p.eta, p.q, r)); // secret: small
  const e = overrides?.e ?? Array.from({ length: p.k }, () => noisePoly(p.n, p.eta, p.q, r)); // error: small
  const t = matVec(A, s, p.q).map((row, i) => polyAdd(row, e[i], p.q)); // public vector t = A s + e
  return { A, s, e, t };
}
// endregion

export interface Cipher { u: Poly[]; v: Poly; r: Poly[]; e1: Poly[]; e2: Poly }

// region:toyEncrypt
function encrypt(p: Params, keys: ToyKeys, bits: number[], seed: number): Cipher {
  const rand = rng(seed);
  const r = Array.from({ length: p.k }, () => noisePoly(p.n, p.eta, p.q, rand));
  const e1 = Array.from({ length: p.k }, () => noisePoly(p.n, p.eta, p.q, rand));
  const e2 = noisePoly(p.n, p.eta, p.q, rand);
  const half = Math.round(p.q / 2);
  const message: Poly = bits.map((b) => b * half); // each message bit becomes 0 or about q/2
  const u = matVec(keys.A, r, p.q, true).map((row, i) => polyAdd(row, e1[i], p.q)); // u = A^T r + e1
  const v = polyAdd(polyAdd(dot(keys.t, r, p.q), e2, p.q), message, p.q); // v = t^T r + e2 + message
  return { u, v, r, e1, e2 };
}
// endregion

export interface Decrypted { bits: number[]; raw: Poly; noise: number[] }

// region:toyDecrypt
function decrypt(p: Params, keys: ToyKeys, c: Cipher, sent?: number[]): Decrypted {
  // v - s^T u = message + (e^T r + e2 - s^T e1): the message plus small noise
  const raw = polySub(c.v, dot(keys.s, c.u, p.q), p.q);
  const bits = raw.map((x) => (x > p.q / 4 && x < (3 * p.q) / 4 ? 1 : 0)); // nearer q/2 than 0 means 1
  const half = Math.round(p.q / 2);
  const noise = raw.map((x, i) => centred(mod(x - (sent ? sent[i] * half : bits[i] * half), p.q), p.q));
  return { bits, raw, noise };
}
// endregion

export { keyGen, encrypt, decrypt };

export const ML_KEM_SETS = [
  { name: "ML-KEM-512", k: 2, eta1: 3, eta2: 2, du: 10, dv: 4, ek: 800, dk: 1632, ct: 768 },
  { name: "ML-KEM-768", k: 3, eta1: 2, eta2: 2, du: 10, dv: 4, ek: 1184, dk: 2400, ct: 1088 },
  { name: "ML-KEM-1024", k: 4, eta1: 2, eta2: 2, du: 11, dv: 5, ek: 1568, dk: 3168, ct: 1568 },
] as const;
