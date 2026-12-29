export interface SearchItem { title: string; href: string; kind: string; text: string; hue: string }

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Every query word must appear (as the start of a word, or anywhere in the title). Title and tag hits score highest. */
export function search(items: SearchItem[], query: string, limit = 8): SearchItem[] {
  const words = norm(query).split(" ").filter(Boolean);
  if (words.length === 0) return [];
  const scored: [number, SearchItem][] = [];
  for (const item of items) {
    const title = norm(item.title);
    const text = norm(item.text);
    let score = 0;
    let all = true;
    for (const w of words) {
      const inTitle = title.split(" ").some((t) => t.startsWith(w));
      const inTitleAny = title.includes(w);
      const inText = text.split(" ").some((t) => t.startsWith(w));
      if (inTitle) score += 10;
      else if (inTitleAny) score += 6;
      else if (inText) score += 3;
      else { all = false; break; }
    }
    if (all) scored.push([score + (title === norm(query) ? 20 : 0), item]);
  }
  return scored.sort((a, b) => b[0] - a[0] || a[1].title.localeCompare(b[1].title)).slice(0, limit).map((x) => x[1]);
}
