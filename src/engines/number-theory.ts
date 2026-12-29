// Number theory engine. Everything uses BigInt so toy RSA numbers and larger examples are exact.

// region:gcd
function gcd(a: bigint, b: bigint): bigint {
  while (b !== 0n) [a, b] = [b, a % b]; // gcd(a, b) = gcd(b, a mod b)
  return a < 0n ? -a : a;
}
// endregion

export interface EuclidRow { a: bigint; b: bigint; q: bigint; r: bigint }
export function gcdSteps(a: bigint, b: bigint): { g: bigint; rows: EuclidRow[] } {
  const rows: EuclidRow[] = [];
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    rows.push({ a: x, b: y, q: x / y, r: x % y });
    [x, y] = [y, x % y];
  }
  return { g: x, rows };
}

// region:extGcd
function extGcd(a: bigint, b: bigint): { g: bigint; x: bigint; y: bigint } {
  // returns g = gcd(a, b) and x, y with a*x + b*y = g (Bezout's identity)
  let [r0, r1] = [a, b];
  let [x0, x1] = [1n, 0n];
  let [y0, y1] = [0n, 1n];
  while (r1 !== 0n) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [x0, x1] = [x1, x0 - q * x1];
    [y0, y1] = [y1, y0 - q * y1];
  }
  return { g: r0, x: x0, y: y0 };
}
// endregion

export function mod(a: bigint, n: bigint): bigint {
  const r = a % n;
  return r < 0n ? r + n : r;
}

// region:modPow
function modPow(base: bigint, exp: bigint, n: bigint): bigint {
  // square-and-multiply: reads the exponent's bits from the least significant end
  let result = 1n;
  base = mod(base, n);
  while (exp > 0n) {
    if (exp & 1n) result = (result * base) % n; // this bit of the exponent is 1
    base = (base * base) % n; // square for the next bit
    exp >>= 1n;
  }
  return result % n;
}
// endregion

export interface PowRow { bit: number; base: bigint; result: bigint }
export function modPowSteps(base: bigint, exp: bigint, n: bigint): { value: bigint; rows: PowRow[] } {
  const rows: PowRow[] = [];
  let result = 1n;
  let b = mod(base, n);
  let e = exp;
  while (e > 0n) {
    const bit = Number(e & 1n);
    if (bit) result = (result * b) % n;
    rows.push({ bit, base: b, result });
    b = (b * b) % n;
    e >>= 1n;
  }
  return { value: result % n, rows };
}

export function modInverse(a: bigint, n: bigint): bigint | null {
  const { g, x } = extGcd(mod(a, n), n);
  return g === 1n ? mod(x, n) : null;
}

export function isPrime(n: bigint): boolean {
  if (n < 2n) return false;
  for (const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  // Miller-Rabin with these twelve bases is deterministic for every n below 3.3 * 10^24
  let d = n - 1n;
  let s = 0;
  while ((d & 1n) === 0n) { d >>= 1n; s++; }
  for (const a of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) {
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    let composite = true;
    for (let r = 1; r < s; r++) {
      x = (x * x) % n;
      if (x === n - 1n) { composite = false; break; }
    }
    if (composite) return false;
  }
  return true;
}

// region:sieve
function sieve(limit: number): boolean[] {
  // isPrime[k] is true when k is prime, for 0 <= k <= limit
  const isPrime = new Array<boolean>(limit + 1).fill(true);
  isPrime[0] = false;
  if (limit >= 1) isPrime[1] = false;
  for (let p = 2; p * p <= limit; p++) {
    if (!isPrime[p]) continue;
    for (let k = p * p; k <= limit; k += p) isPrime[k] = false; // multiples below p*p were already crossed out
  }
  return isPrime;
}
// endregion

export function sieveSteps(limit: number): { primes: number[]; crossed: { p: number; multiples: number[] }[] } {
  const marks = new Array<boolean>(limit + 1).fill(true);
  const crossed: { p: number; multiples: number[] }[] = [];
  for (let p = 2; p * p <= limit; p++) {
    if (!marks[p]) continue;
    const multiples: number[] = [];
    for (let k = p * p; k <= limit; k += p) if (marks[k]) { marks[k] = false; multiples.push(k); }
    crossed.push({ p, multiples });
  }
  const primes: number[] = [];
  for (let k = 2; k <= limit; k++) if (marks[k]) primes.push(k);
  return { primes, crossed };
}

/** Prime factorization by trial division, with the number of divisions tried. */
export function factorize(n: bigint, maxTries = 5_000_000): { factors: bigint[]; tries: number; complete: boolean } {
  const factors: bigint[] = [];
  let tries = 0;
  let m = n;
  for (let p = 2n; p * p <= m; p += p === 2n ? 1n : 2n) {
    if (++tries > maxTries) return { factors, tries, complete: false };
    while (m % p === 0n) { factors.push(p); m /= p; }
  }
  if (m > 1n) factors.push(m);
  return { factors, tries, complete: true };
}

export function totient(n: bigint): bigint {
  const { factors } = factorize(n);
  let result = n;
  for (const p of new Set(factors)) result = (result / p) * (p - 1n);
  return result;
}

/** Chinese remainder theorem for pairwise coprime moduli. */
export function crt(residues: bigint[], moduli: bigint[]): { x: bigint; modulus: bigint } | null {
  let x = 0n;
  let M = 1n;
  for (const m of moduli) M *= m;
  for (let i = 0; i < moduli.length; i++) {
    const Mi = M / moduli[i];
    const inv = modInverse(Mi, moduli[i]);
    if (inv === null) return null; // moduli are not pairwise coprime
    x += residues[i] * Mi * inv;
  }
  return { x: mod(x, M), modulus: M };
}

export { gcd, extGcd, modPow, sieve };
