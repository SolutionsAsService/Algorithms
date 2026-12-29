// Concepts that have a section inside a page rather than a page of their own. Search sends readers there.
export interface Concept { name: string; keywords: string; href: string; blurb: string }

export const CONCEPTS: Concept[] = [
  { name: "Polynomial rings", keywords: "polynomial ring Zq X^n+1 negacyclic quotient ring R_q", href: "/algorithms/post-quantum/ml-kem#mathematics", blurb: "The ring R_q = Z_q[X]/(X^n + 1) that ML-KEM computes in." },
  { name: "Learning With Errors (LWE)", keywords: "LWE learning with errors noisy linear equations lattice problem Regev", href: "/algorithms/post-quantum/ml-kem#mathematics", blurb: "Solving noisy linear equations: the problem post-quantum lattice schemes rest on." },
  { name: "Module-LWE", keywords: "module-lwe mlwe module learning with errors module lattice", href: "/algorithms/post-quantum/ml-kem#mathematics", blurb: "LWE over vectors of polynomials; the basis of ML-KEM and ML-DSA." },
  { name: "Lattice cryptography", keywords: "lattice lattices lattice-based cryptography LWE SIS NTRU post-quantum", href: "/algorithms/post-quantum/ml-kem", blurb: "Cryptography whose security rests on hard problems about lattices." },
  { name: "Finite field GF(2^8)", keywords: "finite field galois field GF(2^8) GF(256) irreducible polynomial 0x11b xtime", href: "/algorithms/cryptography/aes#mathematics", blurb: "The byte arithmetic inside AES." },
  { name: "Integer factorization", keywords: "factoring integer factorization semiprime trial division factor n", href: "/algorithms/cryptography/rsa#attack", blurb: "Why RSA is only as strong as the difficulty of factoring n." },
  { name: "Modular arithmetic", keywords: "modular arithmetic congruence modulo clock arithmetic mod inverse", href: "/mathematics#modular", blurb: "Add, multiply, exponentiate and invert modulo n." },
  { name: "Euler's totient", keywords: "euler totient phi function coprime", href: "/mathematics#primes", blurb: "φ(n), the count of numbers below n that share no factor with n." },
  { name: "Chinese remainder theorem", keywords: "chinese remainder theorem CRT congruences", href: "/mathematics#crt", blurb: "Combine congruences with coprime moduli into one." },
  { name: "Big O notation", keywords: "big o big omega big theta asymptotic growth complexity", href: "/complexity", blurb: "How running time grows with input size." },
  { name: "Inversions", keywords: "inversions out of order pairs sortedness", href: "/algorithms/sorting/bubble-sort#mathematics", blurb: "Out-of-order pairs: what bubble and insertion sort really count." },
  { name: "Shor's algorithm", keywords: "shor quantum factoring period finding quantum computer", href: "/algorithms/cryptography/rsa#limitations", blurb: "The quantum algorithm that would break RSA and elliptic curves." },
  { name: "Post-quantum cryptography", keywords: "post-quantum pqc quantum-safe quantum resistant NIST FIPS 203", href: "/algorithms/post-quantum", blurb: "Cryptography designed to resist quantum computers." },
  { name: "Block cipher modes", keywords: "block cipher mode ECB GCM CBC nonce authenticated encryption", href: "/algorithms/cryptography/aes#how-it-works", blurb: "AES encrypts one block; modes turn it into a way to encrypt messages." },
];
