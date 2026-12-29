"use client";

/** Parse a whole number typed by a person. Returns the value or an error sentence. */
export function parseBig(text: string, opts: { min?: bigint; max?: bigint; label: string }): { v: bigint } | { error: string } {
  const t = text.trim().replace(/[_\s]/g, "");
  if (!/^-?\d+$/.test(t)) return { error: `${opts.label}: enter a whole number.` };
  if (t.length > 120) return { error: `${opts.label}: that number is too long for this laboratory.` };
  const v = BigInt(t);
  if (opts.min !== undefined && v < opts.min) return { error: `${opts.label} must be at least ${opts.min}.` };
  if (opts.max !== undefined && v > opts.max) return { error: `${opts.label} must be at most ${opts.max}.` };
  return { v };
}

export const unwrap = <T,>(r: { v: T } | { error: string }): T | null => ("v" in r ? r.v : null);
export const errOf = (...rs: ({ v: unknown } | { error: string })[]) => rs.map((r) => ("error" in r ? r.error : "")).find(Boolean) ?? "";
