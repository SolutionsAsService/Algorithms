import katex from "katex";

export function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = katex.renderToString(tex, { displayMode: display, throwOnError: false, output: "htmlAndMathml", strict: "ignore" });
  const Tag = display ? "div" : "span";
  return <Tag className={display ? "tex-block" : "tex"} dangerouslySetInnerHTML={{ __html: html }} />;
}
