import { parse } from "@/engines/expr";

type Node = ReturnType<typeof parse>;
const PREC: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 4 };
const FN_TEX: Record<string, string> = { sin: "\\sin", cos: "\\cos", tan: "\\tan", asin: "\\arcsin", acos: "\\arccos", atan: "\\arctan", ln: "\\ln", log: "\\log_{10}", exp: "\\exp", sqrt: "\\sqrt" };

function prec(n: Node): number {
  if (n.k === "bin") return PREC[n.op];
  if (n.k === "neg") return 3;
  return 9;
}
const wrap = (n: Node, min: number, s: string) => (prec(n) < min ? `\\left(${s}\\right)` : s);

function go(n: Node): string {
  switch (n.k) {
    case "num": return String(n.v);
    case "var": return n.name === "pi" ? "\\pi" : n.name.length > 1 && n.name !== "e" ? `\\mathrm{${n.name.replace(/_/g, "\\_")}}` : n.name;
    case "neg": return `-${wrap(n.a, 3, go(n.a))}`;
    case "fn":
      if (n.name === "sqrt") return `\\sqrt{${go(n.a)}}`;
      if (n.name === "abs") return `\\left|${go(n.a)}\\right|`;
      if (n.name === "floor") return `\\lfloor ${go(n.a)}\\rfloor`;
      if (n.name === "ceil") return `\\lceil ${go(n.a)}\\rceil`;
      return `${FN_TEX[n.name] ?? `\\mathrm{${n.name}}`}\\left(${go(n.a)}\\right)`;
    case "bin": {
      const p = PREC[n.op];
      if (n.op === "/") return `\\frac{${go(n.a)}}{${go(n.b)}}`;
      if (n.op === "^") return `${wrap(n.a, 5, go(n.a))}^{${go(n.b)}}`;
      const l = wrap(n.a, p, go(n.a));
      const r = wrap(n.b, p + 1, go(n.b));
      if (n.op === "*") return n.b.k === "num" ? `${l}\\cdot ${r}` : `${l}\\,${r}`; // juxtapose unless a number follows
      return `${l} ${n.op} ${r}`;
    }
  }
}

export function toTex(src: string): string { return go(parse(src)); }
