export default function Sparkline({ points }: { points: number[] }) {
  if (points.length < 2) {
    return <div className="sparkline-placeholder">no data yet</div>;
  }

  const W = 100;
  const H = 36;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const step = W / (points.length - 1);

  const coords = points.map((p, i) => {
    const x = i * step;
    const y = H - ((p - min) / range) * (H - 4) - 2;
    return [x, y] as const;
  });

  const linePath = coords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${W},${H} L0,${H} Z`;
  const lastY = coords[coords.length - 1][1];
  const lastX = coords[coords.length - 1][0];

  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--pink)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--pink)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill="url(#spark-fill)" />
      <path
        d={linePath}
        fill="none"
        stroke="var(--pink-deep)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={lastX} cy={lastY} r="2" fill="var(--pink-deep)" />
    </svg>
  );
}
