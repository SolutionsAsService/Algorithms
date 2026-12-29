// Growth functions for the complexity explorer.

export interface Growth { id: string; label: string; tex: string; f: (n: number) => number; meaning: string }

const factorial = (n: number) => {
  let r = 1;
  for (let i = 2; i <= Math.floor(n); i++) { r *= i; if (!isFinite(r)) return Infinity; }
  return r;
};

export const GROWTH: Growth[] = [
  { id: "1", label: "O(1)", tex: "1", f: () => 1, meaning: "Constant: the work does not depend on the input size, like reading one array element." },
  { id: "logn", label: "O(log n)", tex: "\\log_2 n", f: (n) => Math.log2(Math.max(n, 1)), meaning: "Logarithmic: each step halves the problem, like binary search." },
  { id: "n", label: "O(n)", tex: "n", f: (n) => n, meaning: "Linear: one pass over the input, like finding the largest value." },
  { id: "nlogn", label: "O(n log n)", tex: "n \\log_2 n", f: (n) => n * Math.log2(Math.max(n, 1)), meaning: "Linearithmic: the best a comparison sort can do in the worst case, like merge sort." },
  { id: "n2", label: "O(n²)", tex: "n^2", f: (n) => n * n, meaning: "Quadratic: every pair of items, like bubble sort. Doubling n quadruples the work." },
  { id: "n3", label: "O(n³)", tex: "n^3", f: (n) => n * n * n, meaning: "Cubic: every triple, like the textbook matrix product. Doubling n multiplies the work by 8." },
  { id: "2n", label: "O(2ⁿ)", tex: "2^n", f: (n) => Math.pow(2, n), meaning: "Exponential: every subset, like brute-forcing an n-bit key. Adding one to n doubles the work." },
  { id: "nfact", label: "O(n!)", tex: "n!", f: factorial, meaning: "Factorial: every ordering, like trying every route through n cities." },
];

export function format(x: number): string {
  if (!isFinite(x)) return "more than 10^308";
  if (x < 1e6) return Number.isInteger(x) ? x.toLocaleString("en-US") : x.toFixed(2);
  const [m, e] = x.toExponential(2).split("e+");
  return `${m} × 10${[...e].map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[+d]).join("")}`;
}
