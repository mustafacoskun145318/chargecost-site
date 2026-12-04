// Single-series horizontal bar chart, server-rendered SVG. Hover a bar for its exact value.
type Row = { label: string; value: number; href?: string };
export default function BarChart({ rows, format, title }: { rows: Row[]; format: (v: number) => string; title: string }) {
  const W = 760, labelW = 150, valW = 70, rowH = 22, gap = 2, top = 4;
  const max = Math.max(...rows.map((r) => r.value));
  const plotW = W - labelW - valW;
  const H = top + rows.length * (rowH + gap);
  return (
    <figure className="chart" aria-label={title}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img">
        <title>{title}</title>
        {rows.map((r, i) => {
          const y = top + i * (rowH + gap), w = Math.max(2, (r.value / max) * plotW);
          const bar = (
            <g className="bar">
              <rect x={0} y={y - 1} width={W} height={rowH + 2} fill="transparent" />
              <text x={labelW - 8} y={y + rowH / 2 + 4} textAnchor="end" className="lab">{r.label}</text>
              <path d={`M${labelW},${y + 3} h${w - 4} a4,4 0 0 1 4,4 v${rowH - 14} a4,4 0 0 1 -4,4 h${-(w - 4)} z`} className="mark" />
              <text x={labelW + w + 6} y={y + rowH / 2 + 4} className="val">{format(r.value)}</text>
              <title>{`${r.label}: ${format(r.value)}`}</title>
            </g>
          );
          return r.href ? <a key={r.label} href={r.href}>{bar}</a> : <g key={r.label}>{bar}</g>;
        })}
      </svg>
    </figure>
  );
}
