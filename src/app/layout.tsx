import type { Metadata } from "next";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { SearchProvider } from "@/components/SearchContext";
import { ScrollFocus } from "@/components/ScrollFocus";
import { ALGORITHMS } from "@/data/index";
import { CATEGORIES } from "@/data/categories";
import { CONCEPTS } from "@/data/concepts";
import type { SearchItem } from "@/lib/search";

const SITE = "https://algorithms.shadw.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Algorithm Atlas: an interactive algorithm and cryptography laboratory", template: "%s · Algorithm Atlas" },
  description: "Run, edit and inspect real algorithms: sorting, graphs, number theory, RSA, AES and ML-KEM, checked against published test vectors.",
  icons: { icon: "/favicon.svg" },
  openGraph: { title: "Algorithm Atlas", description: "An interactive laboratory for algorithms, mathematics and cryptography.", url: SITE, images: [{ url: `${SITE}/og.png`, width: 1200, height: 630 }], type: "website" },
  twitter: { card: "summary_large_image", images: [`${SITE}/og.png`] },
};


function searchItems(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const a of ALGORITHMS) {
    const cat = CATEGORIES.find((c) => c.id === a.category)!;
    items.push({
      title: a.name, href: `/algorithms/${a.category}/${a.id}`, kind: cat.name, hue: cat.hue,
      text: [a.tags.join(" "), a.summary, a.subcategory, a.mathematics.map((m) => `${m.concept} ${m.plain}`).join(" "), a.status?.value ?? "", a.applications.join(" ")].join(" "),
    });
  }
  for (const c of CATEGORIES) items.push({ title: c.name, href: `/algorithms/${c.id}`, kind: "Category", hue: c.hue, text: `${c.summary} ${c.planned.join(" ")}` });
  for (const c of CONCEPTS) items.push({ title: c.name, href: c.href, kind: "Concept", hue: "ink", text: `${c.keywords} ${c.blurb}` });
  items.push(
    { title: "Mathematics laboratory", href: "/mathematics", kind: "Laboratory", hue: "green", text: "equation editor formula plot modular arithmetic calculator number theory gcd primes sieve chinese remainder b = As + e" },
    { title: "Complexity explorer", href: "/complexity", kind: "Tool", hue: "ink", text: "big O omega theta growth plot n log n quadratic exponential factorial comparison" },
    { title: "Compare algorithms", href: "/compare", kind: "Tool", hue: "ink", text: "comparison side by side table merge sort quick sort RSA AES ML-KEM BFS Dijkstra benchmark" },
  );
  return items;
}

export default function Root({ children }: { children: React.ReactNode }) {
  const nav = CATEGORIES.map((c) => ({ id: c.id, name: c.name, hue: c.hue, algorithms: ALGORITHMS.filter((a) => a.category === c.id).map((a) => ({ id: a.id, name: a.name })) }));
  return (
    <html lang="en">
      <body>
        <SearchProvider items={searchItems()}>
          <Shell nav={nav}>{children}</Shell>
          <ScrollFocus />
        </SearchProvider>
      </body>
    </html>
  );
}
