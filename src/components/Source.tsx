const KEYWORDS = new Set(["function", "const", "let", "var", "return", "if", "else", "for", "while", "of", "new", "break", "continue", "export", "import", "from", "type", "interface", "true", "false", "null", "undefined", "bigint", "number", "boolean", "string", "void"]);

// A small highlighter: comments, strings, numbers and keywords. Output is plain spans, rendered at build time.
export function Source({ code, title }: { code: string; title?: string }) {
  const parts: React.ReactNode[] = [];
  const re = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d[\d_]*n?\b|\b0x[0-9a-fA-F]+\b)|(\b[A-Za-z_]\w*\b)/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(code))) {
    if (m.index > last) parts.push(code.slice(last, m.index));
    const [text, comment, str, num, word] = m;
    if (comment) parts.push(<span key={i++} className="c">{text}</span>);
    else if (str) parts.push(<span key={i++} className="s">{text}</span>);
    else if (num) parts.push(<span key={i++} className="n">{text}</span>);
    else if (word && KEYWORDS.has(word)) parts.push(<span key={i++} className="k">{text}</span>);
    else parts.push(text);
    last = m.index + text.length;
  }
  parts.push(code.slice(last));
  return (
    <div className="code">
      {title && <h3>{title}</h3>}
      <pre className="src" tabIndex={0} aria-label={title ? `${title}, source code` : "source code"}><code>{parts}</code></pre>
    </div>
  );
}
