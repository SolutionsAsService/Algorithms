// Graph engine: breadth-first search and Dijkstra's algorithm on a small undirected weighted graph.

export interface GNode { id: number; label: string; x: number; y: number }
export interface GEdge { a: number; b: number; w: number }
export interface Graph { nodes: GNode[]; edges: GEdge[] }

export const SAMPLE_GRAPH: Graph = {
  nodes: [
    { id: 0, label: "A", x: 70, y: 70 },
    { id: 1, label: "B", x: 230, y: 40 },
    { id: 2, label: "C", x: 390, y: 80 },
    { id: 3, label: "D", x: 130, y: 210 },
    { id: 4, label: "E", x: 290, y: 180 },
    { id: 5, label: "F", x: 440, y: 230 },
    { id: 6, label: "G", x: 250, y: 300 },
  ],
  edges: [
    { a: 0, b: 1, w: 4 }, { a: 0, b: 3, w: 2 }, { a: 1, b: 2, w: 5 }, { a: 1, b: 4, w: 10 },
    { a: 3, b: 4, w: 3 }, { a: 2, b: 5, w: 3 }, { a: 4, b: 5, w: 4 }, { a: 3, b: 6, w: 8 },
    { a: 4, b: 6, w: 6 }, { a: 5, b: 6, w: 2 },
  ],
};

export function adjacency(g: Graph): { to: number; w: number }[][] {
  const adj: { to: number; w: number }[][] = g.nodes.map(() => []);
  for (const e of g.edges) {
    adj[e.a].push({ to: e.b, w: e.w });
    adj[e.b].push({ to: e.a, w: e.w });
  }
  return adj;
}

export interface BfsStep { current: number; queue: number[]; seen: boolean[]; dist: number[] }

// region:bfs
function bfs(adj: { to: number }[][], start: number, onStep?: (s: BfsStep) => void): number[] {
  const seen = adj.map(() => false);
  const dist = adj.map(() => -1);
  const queue = [start];
  const order: number[] = [];
  seen[start] = true;
  dist[start] = 0;
  while (queue.length > 0) {
    const u = queue.shift()!; // take the oldest discovered node
    order.push(u);
    for (const { to } of adj[u]) {
      if (!seen[to]) {
        seen[to] = true;
        dist[to] = dist[u] + 1; // number of edges from the start
        queue.push(to);
      }
    }
    onStep?.({ current: u, queue: queue.slice(), seen: seen.slice(), dist: dist.slice() });
  }
  return order;
}
// endregion

export interface DijkstraStep { current: number; dist: number[]; prev: number[]; done: boolean[]; relaxed: number[] }

// region:dijkstra
function dijkstra(adj: { to: number; w: number }[][], start: number, onStep?: (s: DijkstraStep) => void) {
  const n = adj.length;
  const dist = new Array<number>(n).fill(Infinity);
  const prev = new Array<number>(n).fill(-1);
  const done = new Array<boolean>(n).fill(false);
  dist[start] = 0;
  for (let round = 0; round < n; round++) {
    let u = -1;
    for (let v = 0; v < n; v++) if (!done[v] && (u === -1 || dist[v] < dist[u])) u = v;
    if (u === -1 || dist[u] === Infinity) break; // the rest cannot be reached
    done[u] = true; // dist[u] is final: weights are non-negative
    const relaxed: number[] = [];
    for (const { to, w } of adj[u]) {
      if (dist[u] + w < dist[to]) {
        dist[to] = dist[u] + w; // found a shorter way to "to"
        prev[to] = u;
        relaxed.push(to);
      }
    }
    onStep?.({ current: u, dist: dist.slice(), prev: prev.slice(), done: done.slice(), relaxed });
  }
  return { dist, prev };
}
// endregion

export function bfsTrace(g: Graph, start: number) {
  const steps: BfsStep[] = [];
  const order = bfs(adjacency(g), start, (s) => steps.push(s));
  return { order, steps };
}

export function dijkstraTrace(g: Graph, start: number) {
  const steps: DijkstraStep[] = [];
  const result = dijkstra(adjacency(g), start, (s) => steps.push(s));
  return { ...result, steps };
}

export function pathTo(prev: number[], target: number): number[] {
  const path: number[] = [];
  for (let v = target; v !== -1; v = prev[v]) path.unshift(v);
  return path;
}

export { bfs, dijkstra };
