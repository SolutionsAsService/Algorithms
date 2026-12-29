import type { Metadata } from "next";
import { CompareTool } from "@/components/labs/CompareTool";

export const metadata: Metadata = { title: "Compare algorithms", description: "Put algorithms side by side: complexity, status, and measured operation counts." };

export default function Page() {
  return (
    <div className="wrap">
      <p className="eyebrow">Tool</p>
      <h1>Compare algorithms</h1>
      <p className="lede">Pick up to five. The table lines up what each one costs and what it is for; the sorts you choose are also run on the same data so you can compare real counts.</p>
      <CompareTool />
    </div>
  );
}
