"use client";
import { createContext, useContext } from "react";
import type { SearchItem } from "@/lib/search";

const Ctx = createContext<SearchItem[]>([]);
export function SearchProvider({ items, children }: { items: SearchItem[]; children: React.ReactNode }) {
  return <Ctx.Provider value={items}>{children}</Ctx.Provider>;
}
export const useSearchItems = () => useContext(Ctx);
