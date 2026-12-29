// Searching engine: binary search with a full trace of lo, mid and hi.

export interface BinaryStep {
  lo: number;
  hi: number;
  mid: number;
  value: number;
  outcome: "found" | "go-left" | "go-right";
}

// region:binarySearch
function binarySearch(sorted: number[], target: number): number {
  let lo = 0;
  let hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2); // avoids overflow in fixed-width integers
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
// endregion

export function binarySearchTrace(sorted: number[], target: number): { index: number; steps: BinaryStep[] } {
  const steps: BinaryStep[] = [];
  let lo = 0;
  let hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const value = sorted[mid];
    if (value === target) {
      steps.push({ lo, hi, mid, value, outcome: "found" });
      return { index: mid, steps };
    }
    if (value < target) {
      steps.push({ lo, hi, mid, value, outcome: "go-right" });
      lo = mid + 1;
    } else {
      steps.push({ lo, hi, mid, value, outcome: "go-left" });
      hi = mid - 1;
    }
  }
  return { index: -1, steps };
}

export { binarySearch };
