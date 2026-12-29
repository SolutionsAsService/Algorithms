export type Difficulty = "beginner" | "intermediate" | "advanced";

export type Status =
  | "Standardized"
  | "Selected for standardization"
  | "Under evaluation"
  | "Research proposal"
  | "Deprecated"
  | "Broken";

export interface Equation {
  concept: string;
  tex: string;
  plain: string;
  explanation: string;
  variables: Record<string, string>;
}

export interface Reference {
  title: string;
  url?: string;
  citation?: string;
}

export interface Algorithm {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  difficulty: Difficulty;
  summary: string;
  tags: string[];
  prerequisites: string[];
  /** Standards status, for cryptographic algorithms. */
  status?: { value: Status; note: string };
  /** A caution shown above the demonstration. */
  caution?: string;
  history: string;
  problem: string;
  mathematics: Equation[];
  howItWorks: string[];
  /** Key of the interactive demonstration. */
  demo: string;
  pseudocode: string;
  /** Keys into the extracted engine source, for example "sorting.bubbleSort". */
  code: { title: string; key: string }[];
  complexity: { best: string; average: string; worst: string; space: string; note?: string };
  applications: string[];
  limitations: string[];
  related: string[];
  references: Reference[];
}

export interface Category {
  id: string;
  name: string;
  group: "Algorithms" | "Mathematics" | "Cryptography" | "Post-quantum";
  hue: "cyan" | "green" | "violet" | "pink";
  summary: string;
  /** Not documented yet: named so the reader can see the plan. */
  planned: string[];
}
