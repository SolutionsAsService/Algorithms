"use client";
import { SortingLab } from "./labs/SortingLab";
import { BinarySearchDemo } from "./labs/BinarySearchDemo";
import { GraphDemo } from "./labs/GraphDemo";
import { NumberTheoryLab } from "./labs/NumberTheoryLab";
import { SieveDemo } from "./labs/SieveDemo";
import { RsaLab } from "./labs/RsaLab";
import { AesLab } from "./labs/AesLab";
import { MlKemLab } from "./labs/MlKemLab";

import { DEMO_KEYS } from "@/data/demo-keys";
export { DEMO_KEYS };

export function Demo({ name }: { name: string }) {
  if (name === "sorting-lab") return <SortingLab />;
  if (name.startsWith("sorting:")) return <SortingLab initial={name.slice(8)} />;
  if (name === "binary-search") return <BinarySearchDemo />;
  if (name === "graph:bfs") return <GraphDemo alg="bfs" />;
  if (name === "graph:dijkstra") return <GraphDemo alg="dijkstra" />;
  if (name === "number-theory:euclid") return <NumberTheoryLab only="euclid" />;
  if (name === "number-theory:modpow") return <NumberTheoryLab only="modpow" />;
  if (name === "number-theory:sieve") return <SieveDemo />;
  if (name === "rsa") return <RsaLab />;
  if (name === "aes") return <AesLab />;
  if (name === "mlkem") return <MlKemLab />;
  return <p className="err" role="alert">No demonstration is registered for “{name}”.</p>;
}
export { NumberTheoryLab, ModularCalculator } from "./labs/NumberTheoryLab";
