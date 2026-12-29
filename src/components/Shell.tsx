"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";

export interface NavCategory { id: string; name: string; hue: string; algorithms: { id: string; name: string }[] }

const TOP = [
  { href: "/algorithms", label: "Algorithms", hue: "cyan", match: ["/algorithms/sorting", "/algorithms/searching", "/algorithms/graphs"] },
  { href: "/mathematics", label: "Mathematics lab", hue: "green", match: ["/algorithms/number-theory"] },
  { href: "/algorithms/cryptography", label: "Cryptography", hue: "violet", match: [] },
  { href: "/algorithms/post-quantum", label: "Post-quantum", hue: "pink", match: [] },
  { href: "/complexity", label: "Complexity", hue: "ink", match: [] },
  { href: "/compare", label: "Compare", hue: "ink", match: [] },
  { href: "/about", label: "About", hue: "ink", match: [] },
];

export function Shell({ nav, children }: { nav: NavCategory[]; children: React.ReactNode }) {
  const path = usePathname().replace(/\/$/, "") || "/";
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const here = (href: string) => (path === href ? ("page" as const) : undefined);
  const topCurrent = (t: (typeof TOP)[number]) =>
    path === t.href || (t.href !== "/algorithms" && path.startsWith(t.href + "/")) || t.match.some((m) => path === m || path.startsWith(m + "/")) ? ("true" as const) : undefined;

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <Link className="brand" href="/"><Logo />Algorithm Atlas</Link>
        <nav className="topnav" aria-label="Main">
          {TOP.map((t) => <Link key={t.href} href={t.href} data-hue={t.hue} aria-current={topCurrent(t)}>{t.label}</Link>)}
        </nav>
        <button className="srch-btn" type="button" onClick={() => { setOpen(true); setTimeout(() => document.querySelector<HTMLInputElement>("#sidebar input[type=search]")?.focus(), 50); }}>Search</button>
        <button className="menu-btn" type="button" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      </header>
      <div className="frame">
        <aside className="side" id="sidebar" data-open={open} aria-label="Browse">
          <SearchBox onNavigate={() => setOpen(false)} />
          <ul>
            <li><Link href="/" aria-current={here("/")}>Home</Link></li>
            <li><Link href="/algorithms" aria-current={here("/algorithms")}>All algorithms</Link></li>
          </ul>
          <h2>Browse</h2>
          {nav.map((c) => {
            const base = `/algorithms/${c.id}`;
            return (
              <details key={c.id} open={path === base || path.startsWith(base + "/")} data-hue={c.hue}>
                <summary><span className="dot" aria-hidden="true" />{c.name}</summary>
                <ul>
                  <li><Link href={base} aria-current={here(base)} data-hue={c.hue}>Overview{c.id === "sorting" ? " and laboratory" : ""}</Link></li>
                  {c.algorithms.map((a) => <li key={a.id}><Link href={`${base}/${a.id}`} aria-current={here(`${base}/${a.id}`)} data-hue={c.hue}>{a.name.replace(/ \(.*\)$/, "")}</Link></li>)}
                </ul>
              </details>
            );
          })}
          <h2 className="side-tools">Laboratories and tools</h2>
          <ul className="side-tools">
            <li><Link href="/mathematics" aria-current={here("/mathematics")} data-hue="green"><span className="dot" aria-hidden="true" />Mathematics laboratory</Link></li>
            <li><Link href="/complexity" aria-current={here("/complexity")} data-hue="ink"><span className="dot" aria-hidden="true" />Complexity explorer</Link></li>
            <li><Link href="/compare" aria-current={here("/compare")} data-hue="ink"><span className="dot" aria-hidden="true" />Compare algorithms</Link></li>
            <li><Link href="/about" aria-current={here("/about")} data-hue="ink"><span className="dot" aria-hidden="true" />About this atlas</Link></li>
          </ul>
        </aside>
        <main id="main">{children}</main>
      </div>
    </>
  );
}
