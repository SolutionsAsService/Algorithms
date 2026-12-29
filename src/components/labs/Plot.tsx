"use client";

export interface Series { name: string; color: string; dash?: string; pts: [number, number][] }

const nice = (lo: number, hi: number, count = 5) => {
  const span = hi - lo || 1, raw = span / count, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? mag * 10;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toPrecision(10));
  return out;
};
const lab = (v: number) => (Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(0) : String(+v.toPrecision(4)));

/** A line plot in an SVG. Points with a non-finite y break the line. */
export function Plot({ series, xlabel, ylabel, ymin, ymax, xmin, xmax, label }: { series: Series[]; xlabel: string; ylabel: string; xmin: number; xmax: number; ymin: number; ymax: number; label: string }) {
  const W = 640, H = 320, L = 52, R = 14, T = 12, B = 40;
  const X = (x: number) => L + ((x - xmin) / (xmax - xmin || 1)) * (W - L - R);
  const Y = (y: number) => T + (1 - (y - ymin) / (ymax - ymin || 1)) * (H - T - B);
  const clampY = (y: number) => Math.max(ymin - (ymax - ymin), Math.min(ymax + (ymax - ymin), y));
  const path = (pts: [number, number][]) => {
    let d = "", pen = false;
    for (const [x, y] of pts) {
      if (!isFinite(y)) { pen = false; continue; }
      d += `${pen ? "L" : "M"}${X(x).toFixed(1)} ${Y(clampY(y)).toFixed(1)}`;
      pen = true;
    }
    return d;
  };
  const xt = nice(xmin, xmax, 6), yt = nice(ymin, ymax, 5);
  return (
    <svg className="vis" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <defs><clipPath id="plotclip"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath></defs>
      {xt.map((v) => <g key={"x" + v}><line x1={X(v)} x2={X(v)} y1={T} y2={H - B} stroke="var(--line)" strokeWidth="1" /><text x={X(v)} y={H - B + 16} textAnchor="middle" fontSize="12" fill="var(--ink2)">{lab(v)}</text></g>)}
      {yt.map((v) => <g key={"y" + v}><line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} stroke="var(--line)" strokeWidth="1" /><text x={L - 6} y={Y(v) + 4} textAnchor="end" fontSize="12" fill="var(--ink2)">{lab(v)}</text></g>)}
      {xmin < 0 && xmax > 0 && <line x1={X(0)} x2={X(0)} y1={T} y2={H - B} stroke="var(--ink2)" strokeWidth="1.5" />}
      {ymin < 0 && ymax > 0 && <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} stroke="var(--ink2)" strokeWidth="1.5" />}
      <g clipPath="url(#plotclip)">{series.map((s) => <path key={s.name} d={path(s.pts)} fill="none" stroke={s.color} strokeWidth="2.6" strokeDasharray={s.dash} strokeLinejoin="round" />)}</g>
      <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" fontSize="13" fill="var(--ink)">{xlabel}</text>
      <text x={14} y={(T + H - B) / 2} textAnchor="middle" fontSize="13" fill="var(--ink)" transform={`rotate(-90 14 ${(T + H - B) / 2})`}>{ylabel}</text>
    </svg>
  );
}
