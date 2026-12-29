// Sorting engine. Every algorithm runs against a Mem, which counts and records each array operation,
// so the same code powers the page, the laboratory, the comparison table and the checks.

export type Event =
  | { t: "cmp"; i: number; j: number }
  | { t: "swap"; i: number; j: number }
  | { t: "set"; i: number; v: number };

export class Mem {
  data: number[];
  comparisons = 0;
  swaps = 0;
  reads = 0;
  writes = 0;
  extra = 0; // extra elements of working memory the algorithm asked for
  events: Event[] = [];
  record: boolean;
  constructor(input: number[], record = true) {
    this.data = input.slice();
    this.record = record;
  }
  get n() {
    return this.data.length;
  }
  get(i: number) {
    this.reads++;
    return this.data[i];
  }
  set(i: number, v: number) {
    this.writes++;
    this.data[i] = v;
    if (this.record) this.events.push({ t: "set", i, v });
  }
  swap(i: number, j: number) {
    this.reads += 2;
    this.writes += 2;
    this.swaps++;
    const x = this.data[i];
    this.data[i] = this.data[j];
    this.data[j] = x;
    if (this.record) this.events.push({ t: "swap", i, j });
  }
  /** Compare two values already read; i and j are the positions to highlight. */
  lt(a: number, b: number, i: number, j: number) {
    this.comparisons++;
    if (this.record) this.events.push({ t: "cmp", i, j });
    return a < b;
  }
  alloc(k: number) {
    this.extra += k;
  }
}

// region:bubbleSort
function bubbleSort(m: Mem) {
  for (let end = m.n - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      if (m.lt(m.get(j + 1), m.get(j), j + 1, j)) {
        m.swap(j, j + 1);
        swapped = true;
      }
    }
    if (!swapped) break; // already sorted: stop early
  }
}
// endregion

// region:selectionSort
function selectionSort(m: Mem) {
  for (let i = 0; i < m.n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < m.n; j++) {
      if (m.lt(m.get(j), m.get(min), j, min)) min = j;
    }
    if (min !== i) m.swap(i, min);
  }
}
// endregion

// region:insertionSort
function insertionSort(m: Mem) {
  for (let i = 1; i < m.n; i++) {
    const key = m.get(i);
    let j = i - 1;
    while (j >= 0 && m.lt(key, m.get(j), i, j)) {
      m.set(j + 1, m.get(j)); // shift larger elements right
      j--;
    }
    m.set(j + 1, key);
  }
}
// endregion

// region:mergeSort
function mergeSort(m: Mem) {
  const sort = (lo: number, hi: number) => {
    if (hi - lo < 2) return;
    const mid = (lo + hi) >> 1;
    sort(lo, mid);
    sort(mid, hi);
    const left: number[] = [];
    const right: number[] = [];
    for (let k = lo; k < mid; k++) left.push(m.get(k));
    for (let k = mid; k < hi; k++) right.push(m.get(k));
    m.alloc(hi - lo);
    let a = 0, b = 0, k = lo;
    while (a < left.length && b < right.length) {
      // "<=" on the left run keeps equal values in their original order (stable)
      if (m.lt(right[b], left[a], mid + b, lo + a)) m.set(k++, right[b++]);
      else m.set(k++, left[a++]);
    }
    while (a < left.length) m.set(k++, left[a++]);
    while (b < right.length) m.set(k++, right[b++]);
  };
  sort(0, m.n);
}
// endregion

// region:quickSort
function quickSort(m: Mem) {
  const sort = (lo: number, hi: number) => {
    if (lo >= hi) return;
    const pivot = m.get(hi); // Lomuto partition, last element as pivot
    let p = lo;
    for (let j = lo; j < hi; j++) {
      if (m.lt(m.get(j), pivot, j, hi)) m.swap(p++, j);
    }
    m.swap(p, hi);
    sort(lo, p - 1);
    sort(p + 1, hi);
  };
  sort(0, m.n - 1);
}
// endregion

// region:heapSort
function heapSort(m: Mem) {
  const siftDown = (root: number, size: number) => {
    for (;;) {
      let big = root;
      const l = 2 * root + 1, r = l + 1;
      if (l < size && m.lt(m.get(big), m.get(l), big, l)) big = l;
      if (r < size && m.lt(m.get(big), m.get(r), big, r)) big = r;
      if (big === root) return;
      m.swap(root, big);
      root = big;
    }
  };
  for (let i = (m.n >> 1) - 1; i >= 0; i--) siftDown(i, m.n); // build a max-heap
  for (let end = m.n - 1; end > 0; end--) {
    m.swap(0, end); // move the largest to its final place
    siftDown(0, end);
  }
}
// endregion

// region:shellSort
function shellSort(m: Mem) {
  for (let gap = m.n >> 1; gap > 0; gap >>= 1) {
    for (let i = gap; i < m.n; i++) {
      const key = m.get(i);
      let j = i;
      while (j >= gap && m.lt(key, m.get(j - gap), i, j - gap)) {
        m.set(j, m.get(j - gap));
        j -= gap;
      }
      m.set(j, key);
    }
  }
}
// endregion

// region:countingSort
function countingSort(m: Mem) {
  // For non-negative integers only: counts how often each value occurs, then rewrites the array.
  let max = 0;
  for (let i = 0; i < m.n; i++) max = Math.max(max, m.get(i));
  const count = new Array<number>(max + 1).fill(0);
  m.alloc(max + 1);
  for (let i = 0; i < m.n; i++) count[m.get(i)]++;
  let k = 0;
  for (let v = 0; v <= max; v++) while (count[v]-- > 0) m.set(k++, v);
}
// endregion

export interface SortInfo {
  id: string;
  name: string;
  run: (m: Mem) => void;
  comparison: boolean; // false for counting sort: it never compares two elements
  stable: boolean;
  inPlace: boolean;
  best: string;
  average: string;
  worst: string;
  space: string;
}

export const SORTS: SortInfo[] = [
  { id: "bubble-sort", name: "Bubble Sort", run: bubbleSort, comparison: true, stable: true, inPlace: true, best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
  { id: "selection-sort", name: "Selection Sort", run: selectionSort, comparison: true, stable: false, inPlace: true, best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
  { id: "insertion-sort", name: "Insertion Sort", run: insertionSort, comparison: true, stable: true, inPlace: true, best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
  { id: "merge-sort", name: "Merge Sort", run: mergeSort, comparison: true, stable: true, inPlace: false, best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)" },
  { id: "quick-sort", name: "Quick Sort", run: quickSort, comparison: true, stable: false, inPlace: true, best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)" },
  { id: "heap-sort", name: "Heap Sort", run: heapSort, comparison: true, stable: false, inPlace: true, best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(1)" },
  { id: "shell-sort", name: "Shell Sort", run: shellSort, comparison: true, stable: false, inPlace: true, best: "O(n log n)", average: "depends on gaps", worst: "O(n²) with these gaps", space: "O(1)" },
  { id: "counting-sort", name: "Counting Sort", run: countingSort, comparison: false, stable: true, inPlace: false, best: "O(n + k)", average: "O(n + k)", worst: "O(n + k)", space: "O(k)" },
];

export interface SortResult {
  sorted: number[];
  comparisons: number;
  swaps: number;
  reads: number;
  writes: number;
  extra: number;
  ms: number;
  events: Event[];
}

export function runSort(id: string, input: number[], record = true): SortResult {
  const info = SORTS.find((s) => s.id === id);
  if (!info) throw new Error(`unknown sort ${id}`);
  const m = new Mem(input, record);
  const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
  info.run(m);
  const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
  return { sorted: m.data, comparisons: m.comparisons, swaps: m.swaps, reads: m.reads, writes: m.writes, extra: m.extra, ms: t1 - t0, events: m.events };
}

/** Apply one recorded event to a display array. */
export function applyEvent(arr: number[], e: Event) {
  if (e.t === "swap") {
    const x = arr[e.i];
    arr[e.i] = arr[e.j];
    arr[e.j] = x;
  } else if (e.t === "set") arr[e.i] = e.v;
}

/** Small seeded generator so "random" arrays can be reproduced. */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomArray(n: number, seed: number, max = 99) {
  const r = seededRandom(seed);
  return Array.from({ length: n }, () => 1 + Math.floor(r() * max));
}
