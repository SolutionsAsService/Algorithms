import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ALGORITHMS } from "@/data/index";
import { AlgoPage } from "@/components/AlgoPage";

export const dynamicParams = false;
export const generateStaticParams = () => ALGORITHMS.map((a) => ({ category: a.category, slug: a.id }));

export async function generateMetadata({ params }: { params: Promise<{ category: string; slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = ALGORITHMS.find((x) => x.id === slug);
  return a ? { title: a.name, description: a.summary } : {};
}

export default async function Page({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const { category, slug } = await params;
  const a = ALGORITHMS.find((x) => x.id === slug && x.category === category);
  if (!a) notFound();
  return <AlgoPage a={a} />;
}
