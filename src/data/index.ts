import { CORE } from "./algorithms-core.ts";
import { MATH } from "./algorithms-math.ts";
import { CRYPTO } from "./algorithms-crypto.ts";
import code from "./generated/code.json" with { type: "json" };
import type { Algorithm } from "./types.ts";

export const ALGORITHMS: Algorithm[] = [...CORE, ...MATH, ...CRYPTO];
export const CODE = code as Record<string, string>;

export const byId = (id: string) => ALGORITHMS.find((a) => a.id === id);
export const inCategory = (c: string) => ALGORITHMS.filter((a) => a.category === c);
