// Runs after `next build`. Writes the Shadw and Vercel files, removes build debris from site/, and checks
// that the result is consistent: config files agree, og:image is absolute, and every internal link resolves.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const NAME = "algorithms";
const HOST = `https://${NAME}.shadw.app`;
const SITE = "site";
const w = (p, s) => writeFileSync(p, s);
const j = (o) => JSON.stringify(o, null, 2) + "\n";

if (!existsSync(join(SITE, "index.html"))) throw new Error("site/index.html is missing: did next build run?");

for (const d of ["types", "cache", "dev", "server", "diagnostics"]) rmSync(join(SITE, d), { recursive: true, force: true });
for (const f of readdirSync(SITE)) if (f.startsWith("trace") || f.endsWith(".json.bak")) rmSync(join(SITE, f), { force: true });

const common = { framework: null, installCommand: "", buildCommand: "", cleanUrls: true, fluid: true };
w("vercel.json", j({ ...common, outputDirectory: SITE }));
w(join(SITE, "vercel.json"), j({ ...common, outputDirectory: "." }));
w("fluid.json", j({ project: NAME, static_dir: SITE, routes: [{ pattern: "/", target: "static" }] }));
w(join(SITE, ".nojekyll"), "");
w("index.html", `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Algorithm Atlas</title>
<meta http-equiv="refresh" content="0; url=${SITE}/"><link rel="canonical" href="${HOST}/">
<meta name="robots" content="noindex"></head>
<body><p><a href="${SITE}/">Open the Algorithm Atlas</a></p>
<script>location.replace("${SITE}/");</script></body></html>
`);
w(".vercelignore", "/src/\n/scripts/\n/node_modules/\n/design/\n/public/\n/.next/\n/DESIGN-LOG.md\n/CLAUDE.md\n");

// ---- checks ----
const fail = [];
const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const root = read("vercel.json"), inner = read(join(SITE, "vercel.json")), fluid = read("fluid.json");
for (const [k, v] of Object.entries(common)) if (root[k] !== v || inner[k] !== v) fail.push(`vercel.json ${k} must be ${JSON.stringify(v)}`);
if (root.outputDirectory !== SITE) fail.push("root vercel.json outputDirectory must be the site folder");
if (inner.outputDirectory !== ".") fail.push("site/vercel.json outputDirectory must be .");
if (fluid.static_dir !== SITE || fluid.project !== NAME) fail.push("fluid.json project/static_dir disagree");
if (JSON.stringify(fluid.routes) !== JSON.stringify([{ pattern: "/", target: "static" }])) fail.push("fluid.json routes must be exactly [{pattern:'/',target:'static'}]");
for (const line of readFileSync(".vercelignore", "utf8").split("\n").filter(Boolean)) if (!line.startsWith("/")) fail.push(`.vercelignore entry ${line} is not root-anchored`);
if (/^\/?site\/?$/.test(readFileSync(".vercelignore", "utf8").split("\n").map((s) => s.trim()).find((s) => /site/.test(s)) ?? "")) fail.push(".vercelignore ignores site/");

const home = readFileSync(join(SITE, "index.html"), "utf8");
const og = /<meta property="og:image" content="([^"]+)"/.exec(home);
if (!og || !og[1].startsWith(HOST + "/")) fail.push(`og:image must be absolute on ${HOST} (found ${og ? og[1] : "none"})`);
else if (!existsSync(join(SITE, og[1].slice(HOST.length + 1)))) fail.push(`og:image file ${og[1]} is not in site/`);

// every file
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : files.push(p); } })(SITE);
const htmls = files.filter((f) => f.endsWith(".html"));
const urlOf = (f) => "/" + relative(SITE, f).replace(/\\/g, "/");
const exists = (u) => { const p = u.replace(/\/$/, "") || "/"; return files.some((f) => { const x = urlOf(f); return x === p || x === p + ".html" || x === p + "/index.html" || (p === "/" && x === "/index.html"); }); };
const idsOf = new Map(htmls.map((f) => [f, new Set([...readFileSync(f, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const fileFor = (u) => htmls.find((f) => { const x = urlOf(f); const p = u.replace(/\/$/, "") || "/"; return x === p + ".html" || x === p + "/index.html" || (p === "/" && x === "/index.html"); });

let links = 0;
for (const f of htmls) {
  if (f.endsWith("404.html") || f.includes("_not-found")) continue;
  const html = readFileSync(f, "utf8");
  for (const m of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    const href = m[1];
    if (/^(https?:|mailto:|tel:)/.test(href)) continue;
    links++;
    const [path, hash] = href.split("#");
    const target = path === "" ? f : fileFor(path || "/");
    if (path !== "" && !exists(path)) { fail.push(`${urlOf(f)}: link to ${href} has no file`); continue; }
    if (hash && target && idsOf.get(target) && !idsOf.get(target).has(hash)) fail.push(`${urlOf(f)}: link to ${href} has no element with id "${hash}"`);
  }
}
if (fail.length) { console.error("finish-site: FAILED\n - " + fail.join("\n - ")); process.exit(1); }
console.log(`finish-site: ${htmls.length} pages, ${links} internal links checked, Shadw/Vercel files agree, og:image absolute.`);
