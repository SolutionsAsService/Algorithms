// Copies the marked regions of the engine source files into src/data/generated/code.json,
// so the implementation shown on a page is the code that runs in the laboratory.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, basename } from "node:path";

const dir = "src/engines";
const out = {};
for (const file of readdirSync(dir).filter((f) => f.endsWith(".ts")).sort()) {
  const text = readFileSync(join(dir, file), "utf8").split("\n");
  const key = basename(file, ".ts");
  for (let i = 0; i < text.length; i++) {
    const m = /^\/\/ region:(\w+)\s*$/.exec(text[i]);
    if (!m) continue;
    let j = i + 1;
    while (j < text.length && !/^\/\/ endregion\s*$/.test(text[j])) j++;
    if (j >= text.length) throw new Error(`${file}: region ${m[1]} is not closed`);
    out[`${key}.${m[1]}`] = text.slice(i + 1, j).join("\n").trim() + "\n";
    i = j;
  }
}
mkdirSync("src/data/generated", { recursive: true });
writeFileSync("src/data/generated/code.json", JSON.stringify(out, null, 1) + "\n");
console.log(`extracted ${Object.keys(out).length} code regions`);
