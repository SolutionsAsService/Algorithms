import type { Category } from "./types.ts";

export const CATEGORIES: Category[] = [
  {
    id: "sorting", name: "Sorting", group: "Algorithms", hue: "cyan",
    summary: "Put a list in order. Run seven comparison sorts and a counting sort on the same data and watch every comparison and swap.",
    planned: ["Radix Sort", "Bucket Sort", "TimSort", "IntroSort", "Tree Sort", "Comb Sort", "Cocktail Shaker Sort", "Bitonic Sort"],
  },
  {
    id: "searching", name: "Searching", group: "Algorithms", hue: "cyan",
    summary: "Find a value in a collection, by halving a sorted range or by walking a graph.",
    planned: ["Linear Search", "Jump Search", "Interpolation Search", "Exponential Search", "Fibonacci Search", "Ternary Search", "Hash Table Lookup", "A* Search"],
  },
  {
    id: "graphs", name: "Graph algorithms", group: "Algorithms", hue: "cyan",
    summary: "Traverse a network, find shortest paths, and follow every step on a graph you can edit.",
    planned: ["DFS", "Bellman-Ford", "Floyd-Warshall", "Kruskal", "Prim", "Topological Sort", "Tarjan", "Kosaraju", "Ford-Fulkerson", "Edmonds-Karp", "PageRank"],
  },
  {
    id: "number-theory", name: "Number theory", group: "Mathematics", hue: "green",
    summary: "The arithmetic under cryptography: divisors, primes and arithmetic on a clock.",
    planned: ["Prime Factorization", "Chinese Remainder Theorem", "Euler's Totient", "Fermat's Little Theorem", "Discrete Logarithms", "Primitive Roots", "Quadratic Residues"],
  },
  {
    id: "cryptography", name: "Cryptography", group: "Cryptography", hue: "violet",
    summary: "Ciphers and public-key systems, worked through with real numbers and checked against the standards' test vectors.",
    planned: ["ChaCha20", "DES and 3DES", "Diffie-Hellman", "Elliptic Curve Cryptography", "ECDSA and EdDSA", "SHA-2 and SHA-3", "BLAKE2 and BLAKE3", "Argon2, scrypt, bcrypt, PBKDF2"],
  },
  {
    id: "post-quantum", name: "Post-quantum cryptography", group: "Post-quantum", hue: "pink",
    summary: "Cryptography designed to resist quantum computers, organised by the mathematics it rests on.",
    planned: ["ML-DSA (FIPS 204)", "SLH-DSA (FIPS 205)", "FN-DSA", "Merkle signatures, XMSS, LMS", "Classic McEliece, BIKE, HQC", "UOV", "SIDH and SIKE (broken)", "Shor's and Grover's algorithms"],
  },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id)!;
