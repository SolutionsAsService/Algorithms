import type { Metadata } from "next";
import { ComplexityPlotter } from "@/components/labs/ComplexityPlotter";

export const metadata: Metadata = { title: "Complexity explorer", description: "Plot how running time grows with input size, and what that costs in real time." };

export default function Page() {
  return (
    <div className="wrap">
      <p className="eyebrow">Tool</p>
      <h1>Complexity explorer</h1>
      <p className="lede">Big-O notation says how the work grows as the input grows. Draw the common growth rates, then see what each one costs in seconds, days and years.</p>
      <ComplexityPlotter />
    </div>
  );
}
