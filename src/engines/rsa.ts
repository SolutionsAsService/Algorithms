// Textbook RSA with small numbers. It exists to make every step visible. It is not secure:
// there is no padding, and the numbers can be factored by hand in a moment.
import { extGcd, factorize, gcd, isPrime, mod, modInverse, modPow } from "./number-theory.ts";

export interface RsaKey {
  p: bigint;
  q: bigint;
  n: bigint;
  phi: bigint;
  e: bigint;
  d: bigint;
}

export type RsaResult = { ok: true; key: RsaKey } | { ok: false; error: string };

// region:rsaKey
export function makeKey(p: bigint, q: bigint, e: bigint): RsaResult {
  if (!isPrime(p)) return { ok: false, error: `p = ${p} is not prime.` };
  if (!isPrime(q)) return { ok: false, error: `q = ${q} is not prime.` };
  if (p === q) return { ok: false, error: "p and q must be different primes." };
  const n = p * q;
  const phi = (p - 1n) * (q - 1n);
  if (e <= 1n || e >= phi) return { ok: false, error: `e must satisfy 1 < e < φ(n) = ${phi}.` };
  if (gcd(e, phi) !== 1n) return { ok: false, error: `e = ${e} shares a factor with φ(n) = ${phi}, so it has no inverse.` };
  const d = modInverse(e, phi);
  if (d === null) return { ok: false, error: "No private exponent exists for this e." };
  return { ok: true, key: { p, q, n, phi, e, d } };
}
// endregion

// region:rsaOps

export const encryptNumber = (m: bigint, k: Pick<RsaKey, "n" | "e">) => modPow(m, k.e, k.n);
export const decryptNumber = (c: bigint, k: Pick<RsaKey, "n" | "d">) => modPow(c, k.d, k.n);
export const signNumber = (m: bigint, k: Pick<RsaKey, "n" | "d">) => modPow(m, k.d, k.n);
export const verifyNumber = (s: bigint, m: bigint, k: Pick<RsaKey, "n" | "e">) => modPow(s, k.e, k.n) === mod(m, k.n);
// endregion

/** Each character becomes its code point; every code point must be smaller than n. */
export function textToBlocks(text: string, n: bigint): { blocks: bigint[] } | { error: string } {
  const blocks: bigint[] = [];
  for (const ch of text) {
    const code = BigInt(ch.codePointAt(0)!);
    if (code >= n) return { error: `The character “${ch}” has code ${code}, which is not smaller than n = ${n}. Use larger primes or simpler text.` };
    blocks.push(code);
  }
  return { blocks };
}

export function blocksToText(blocks: bigint[]): string {
  return blocks.map((b) => String.fromCodePoint(Number(b))).join("");
}

/** Break the key by factoring n, and report how many trial divisions that took. */
export function attack(n: bigint, e: bigint) {
  const { factors, tries, complete } = factorize(n);
  if (!complete || factors.length !== 2) return { broken: false as const, tries };
  const [p, q] = factors;
  const phi = (p - 1n) * (q - 1n);
  const d = modInverse(e, phi);
  return { broken: d !== null, p, q, phi, d, tries };
}

export { extGcd };
