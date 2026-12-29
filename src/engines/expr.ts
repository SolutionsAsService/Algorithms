// A small, safe expression evaluator for the formula laboratory: no eval, no property access.
// Supports + - * / ^, parentheses, unary minus, the constants pi and e, named variables and
// the functions sin cos tan asin acos atan sqrt abs ln log exp floor ceil round.

const FUNCS: Record<string, (x: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
  sqrt: Math.sqrt, abs: Math.abs, ln: Math.log, log: Math.log10, exp: Math.exp,
  floor: Math.floor, ceil: Math.ceil, round: Math.round,
};

type Node =
  | { k: "num"; v: number }
  | { k: "var"; name: string }
  | { k: "neg"; a: Node }
  | { k: "bin"; op: string; a: Node; b: Node }
  | { k: "fn"; name: string; a: Node };

function tokenize(src: string): string[] {
  const out: string[] = [];
  const re = /\s*(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+|[A-Za-z_][A-Za-z0-9_]*|[-+*/^(),])/y;
  let pos = 0;
  while (pos < src.length) {
    if (/^\s*$/.test(src.slice(pos))) break;
    re.lastIndex = pos;
    const m = re.exec(src);
    if (!m) throw new Error(`Unexpected character “${src[pos]}” at position ${pos + 1}`);
    out.push(m[1]);
    pos = re.lastIndex;
  }
  return out;
}

export function parse(src: string): Node {
  const toks = tokenize(src);
  let i = 0;
  const peek = () => toks[i];
  const next = () => toks[i++];
  const isNum = (t: string) => /^(\d|\.\d)/.test(t);
  const isName = (t: string) => /^[A-Za-z_]/.test(t);

  function expr(): Node {
    let a = term();
    while (peek() === "+" || peek() === "-") {
      const op = next();
      a = { k: "bin", op, a, b: term() };
    }
    return a;
  }
  function term(): Node {
    let a = unary();
    for (;;) {
      const t = peek();
      if (t === "*" || t === "/") { next(); a = { k: "bin", op: t, a, b: unary() }; }
      else if (t !== undefined && (isNum(t) || isName(t) || t === "(")) a = { k: "bin", op: "*", a, b: unary() }; // 2x, 3(x+1)
      else return a;
    }
  }
  function unary(): Node {
    if (peek() === "-") { next(); return { k: "neg", a: unary() }; }
    if (peek() === "+") { next(); return unary(); }
    return power();
  }
  function power(): Node {
    const base = atom();
    if (peek() === "^") { next(); return { k: "bin", op: "^", a: base, b: unary() }; } // right-associative
    return base;
  }
  function atom(): Node {
    const t = next();
    if (t === undefined) throw new Error("The expression ends too soon");
    if (isNum(t)) return { k: "num", v: parseFloat(t) };
    if (t === "(") {
      const inner = expr();
      if (next() !== ")") throw new Error("Missing closing parenthesis");
      return inner;
    }
    if (isName(t)) {
      if (peek() === "(" && FUNCS[t]) {
        next();
        const a = expr();
        if (next() !== ")") throw new Error("Missing closing parenthesis");
        return { k: "fn", name: t, a };
      }
      return { k: "var", name: t };
    }
    throw new Error(`Unexpected “${t}”`);
  }
  const tree = expr();
  if (i < toks.length) throw new Error(`Unexpected “${toks[i]}”`);
  return tree;
}

export function variables(node: Node, acc = new Set<string>()): Set<string> {
  if (node.k === "var") { if (node.name !== "pi" && node.name !== "e") acc.add(node.name); }
  else if (node.k === "neg" || node.k === "fn") variables(node.a, acc);
  else if (node.k === "bin") { variables(node.a, acc); variables(node.b, acc); }
  return acc;
}

export function evaluate(node: Node, env: Record<string, number>): number {
  switch (node.k) {
    case "num": return node.v;
    case "var":
      if (node.name === "pi") return Math.PI;
      if (node.name === "e") return Math.E;
      if (node.name in env) return env[node.name];
      throw new Error(`Unknown variable ${node.name}`);
    case "neg": return -evaluate(node.a, env);
    case "fn": return FUNCS[node.name](evaluate(node.a, env));
    case "bin": {
      const a = evaluate(node.a, env), b = evaluate(node.b, env);
      switch (node.op) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/": return a / b;
        default: return Math.pow(a, b);
      }
    }
  }
}

export function compile(src: string) {
  const tree = parse(src);
  return { vars: [...variables(tree)], run: (env: Record<string, number>) => evaluate(tree, env) };
}
