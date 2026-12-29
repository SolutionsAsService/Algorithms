// AES (FIPS 197), encryption of one 16-byte block, with a trace of the state after every step.
// Educational implementation: not constant-time and not for protecting real data.
// A state is 16 bytes in column-major order: byte at row r, column c sits at index r + 4c.

// region:gfMul
function gfMul(a: number, b: number): number {
  // multiplication in GF(2^8) modulo x^8 + x^4 + x^3 + x + 1 (0x11b)
  let product = 0;
  for (let i = 0; i < 8; i++) {
    if (b & 1) product ^= a; // add (xor) a when this bit of b is set
    const carry = a & 0x80;
    a = (a << 1) & 0xff; // multiply a by x
    if (carry) a ^= 0x1b; // reduce: x^8 = x^4 + x^3 + x + 1
    b >>= 1;
  }
  return product;
}
// endregion

const rotl8 = (x: number, n: number) => ((x << n) | (x >> (8 - n))) & 0xff;

// region:sbox
function buildSbox(): number[] {
  // S(x) = affine transform of the multiplicative inverse of x in GF(2^8), with 0 mapped to 0
  const sbox: number[] = [];
  for (let x = 0; x < 256; x++) {
    let inv = 0;
    if (x !== 0) for (let y = 1; y < 256; y++) if (gfMul(x, y) === 1) { inv = y; break; }
    sbox.push(inv ^ rotl8(inv, 1) ^ rotl8(inv, 2) ^ rotl8(inv, 3) ^ rotl8(inv, 4) ^ 0x63);
  }
  return sbox;
}
// endregion

export const SBOX = buildSbox();

export type KeyBytes = number[]; // 16, 24 or 32 bytes

// region:keyExpansion
function keyExpansion(key: KeyBytes): number[][] {
  // returns one 16-byte round key per round, Nr + 1 in total
  const nk = key.length / 4;
  const nr = nk + 6;
  const w: number[][] = [];
  for (let i = 0; i < nk; i++) w.push(key.slice(4 * i, 4 * i + 4));
  let rcon = 1;
  for (let i = nk; i < 4 * (nr + 1); i++) {
    let t = w[i - 1].slice();
    if (i % nk === 0) {
      t = [t[1], t[2], t[3], t[0]].map((b) => SBOX[b]); // RotWord then SubWord
      t[0] ^= rcon;
      rcon = gfMul(rcon, 2); // next round constant: powers of x in GF(2^8)
    } else if (nk > 6 && i % nk === 4) {
      t = t.map((b) => SBOX[b]); // AES-256 only
    }
    w.push(w[i - nk].map((b, k) => b ^ t[k]));
  }
  const roundKeys: number[][] = [];
  for (let r = 0; r <= nr; r++) roundKeys.push(w.slice(4 * r, 4 * r + 4).flat());
  return roundKeys;
}
// endregion

// region:rounds
function subBytes(s: number[]) {
  return s.map((b) => SBOX[b]);
}

function shiftRows(s: number[]) {
  const out = new Array<number>(16);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) out[r + 4 * c] = s[r + 4 * ((c + r) % 4)]; // row r moves left by r
  return out;
}

function mixColumns(s: number[]) {
  const out = new Array<number>(16);
  for (let c = 0; c < 4; c++) {
    const [a0, a1, a2, a3] = s.slice(4 * c, 4 * c + 4);
    out[4 * c] = gfMul(a0, 2) ^ gfMul(a1, 3) ^ a2 ^ a3;
    out[4 * c + 1] = a0 ^ gfMul(a1, 2) ^ gfMul(a2, 3) ^ a3;
    out[4 * c + 2] = a0 ^ a1 ^ gfMul(a2, 2) ^ gfMul(a3, 3);
    out[4 * c + 3] = gfMul(a0, 3) ^ a1 ^ a2 ^ gfMul(a3, 2);
  }
  return out;
}

function addRoundKey(s: number[], k: number[]) {
  return s.map((b, i) => b ^ k[i]);
}
// endregion

export interface AesStep {
  round: number;
  op: "input" | "AddRoundKey" | "SubBytes" | "ShiftRows" | "MixColumns";
  state: number[];
  key?: number[];
}

// region:encryptBlock
function encryptBlock(plain: number[], key: KeyBytes, trace?: AesStep[]): number[] {
  const roundKeys = keyExpansion(key);
  const nr = roundKeys.length - 1;
  const log = (round: number, op: AesStep["op"], state: number[], k?: number[]) => trace?.push({ round, op, state: state.slice(), key: k });
  let s = plain.slice();
  log(0, "input", s);
  s = addRoundKey(s, roundKeys[0]);
  log(0, "AddRoundKey", s, roundKeys[0]);
  for (let round = 1; round <= nr; round++) {
    s = subBytes(s);
    log(round, "SubBytes", s);
    s = shiftRows(s);
    log(round, "ShiftRows", s);
    if (round < nr) { // the last round has no MixColumns
      s = mixColumns(s);
      log(round, "MixColumns", s);
    }
    s = addRoundKey(s, roundKeys[round]);
    log(round, "AddRoundKey", s, roundKeys[round]);
  }
  return s;
}
// endregion

export function encrypt(plain: number[], key: KeyBytes) {
  const trace: AesStep[] = [];
  const cipher = encryptBlock(plain, key, trace);
  return { cipher, trace, roundKeys: keyExpansion(key) };
}

export const toHex = (bytes: number[]) => bytes.map((b) => b.toString(16).padStart(2, "0")).join("");

export function fromHex(hex: string, length: number): number[] | null {
  const clean = hex.replace(/\s+/g, "").toLowerCase();
  if (!/^[0-9a-f]*$/.test(clean) || clean.length !== length * 2) return null;
  return Array.from({ length }, (_, i) => parseInt(clean.slice(2 * i, 2 * i + 2), 16));
}

export { gfMul, keyExpansion, encryptBlock, shiftRows, mixColumns, subBytes, addRoundKey };
