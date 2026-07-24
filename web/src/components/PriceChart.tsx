import { useMemo } from "react";

interface PriceChartProps {
  data: { timestamp: number; price: number }[];
  color?: string;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString("pt-BR", {
    month: "short",
    day: "numeric",
  });
}

export default function PriceChart({ data }: PriceChartProps) {
  const { path, areaPath, min, max, lastPrice, lastX, lastY, labels } =
    useMemo(() => {
      if (data.length < 2)
        return {
          path: "",
          areaPath: "",
          min: 0,
          max: 0,
          lastPrice: 0,
          lastX: 0,
          lastY: 0,
          labels: [] as string[],
        };

      const W = 100;
      const H = 50;
      const prices = data.map((d) => d.price);
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      const range = max - min || 1;
      const step = W / (data.length - 1);

      const coords = data.map((d, i) => {
        const x = i * step;
        const y = H - ((d.price - min) / range) * (H - 6) - 3;
        return [x, y] as const;
      });

      const path = coords
        .map(
          ([x, y], i) =>
            `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`,
        )
        .join(" ");
      const areaPath = `${path} L${W},${H} L0,${H} Z`;
      const last = coords[coords.length - 1];

      // Pick ~5 evenly spaced date labels
      const labelIndices = [
        0,
        Math.floor(data.length / 4),
        Math.floor(data.length / 2),
        Math.floor((data.length * 3) / 4),
        data.length - 1,
      ];
      const labels = labelIndices.map((i) => formatDate(data[i].timestamp));

      return {
        path,
        areaPath,
        min,
        max,
        lastPrice: data[data.length - 1].price,
        lastX: last[0],
        lastY: last[1],
        labels,
      };
    }, [data]);

  if (!path) return null;

  const pctChange = ((lastPrice - data[0].price) / data[0].price) * 100;
  const isUp = pctChange >= 0;
  const chartColor = isUp ? "#65e6b4" : "#ff709d";

  return (
    <div className="price-chart-wrap">
      <div className="price-chart-header">
        <span className="price-chart-current">
          R$ {lastPrice.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
        </span>
        <span className={`price-chart-change ${isUp ? "up" : "down"}`}>
          {isUp ? "▲" : "▼"} {Math.abs(pctChange).toFixed(1)}%
        </span>
      </div>

      <svg
        className="price-chart"
        viewBox="0 0 100 50"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={chartColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor={chartColor} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#chart-fill)" />
        <path
          d={path}
          fill="none"
          stroke={chartColor}
          strokeWidth="1"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <circle
          cx={lastX}
          cy={lastY}
          r="1.5"
          fill={chartColor}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="price-chart-labels">
        {labels.map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </div>

      <div className="price-chart-range">
        <span>
          baixa: R$ {min.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
        </span>
        <span>
          alta: R$ {max.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
        </span>
      </div>
    </div>
  );
}
