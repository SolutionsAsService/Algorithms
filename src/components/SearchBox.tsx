"use client";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { search, type SearchItem } from "@/lib/search";
import { useSearchItems } from "./SearchContext";

export function SearchBox({ large = false, onNavigate, name = "Search the atlas" }: { large?: boolean; onNavigate?: () => void; name?: string }) {
  const items = useSearchItems();
  const [q, setQ] = useState("");
  const id = useId();
  const results = useMemo<SearchItem[]>(() => search(items, q, large ? 8 : 6), [items, q, large]);
  return (
    <div className={`searchbox${large ? " large" : ""}`} role="search" aria-label={name}>
      <label htmlFor={id} className="sr">Search algorithms, mathematics and cryptography</label>
      <input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: quick sort, AES, prime numbers" autoComplete="off" spellCheck={false} />
      <p className="sr" aria-live="polite">{q.trim() ? `${results.length} result${results.length === 1 ? "" : "s"}` : ""}</p>
      {q.trim() !== "" && (
        results.length > 0 ? (
          <ul className="results">
            {results.map((r) => (
              <li key={r.href + r.title}>
                <Link href={r.href} data-hue={r.hue} onClick={() => { setQ(""); onNavigate?.(); }}>
                  <span className="dot" aria-hidden="true" />
                  <span><b>{r.title}</b> <span className="muted">{r.kind}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="muted">No match. Try a standard (FIPS 203), an acronym (LWE) or a topic (sorting).</p>
      )}
    </div>
  );
}
