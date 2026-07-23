import { useCallback, useEffect, useState } from "react";
import { useWallet } from "./wallet";
import type { Payment } from "@breeztech/breez-sdk-spark";
import PaymentHistory from "./PaymentHistory";

// Build a running-balance series from chronological payments (oldest → newest).
// Each point = cumulative balance after that payment. We prepend a 0 origin so
// the line always has at least two points.
function buildBalanceSeries(payments: Payment[]): number[] {
  const sorted = [...payments].sort((a, b) => a.timestamp - b.timestamp);
  let running = 0;
  const points = [0];
  for (const p of sorted) {
    const amt = Number(p.amount ?? 0);
    running += p.paymentType === "receive" ? amt : -amt;
    points.push(running);
  }
  return points;
}

function Sparkline({ points }: { points: number[] }) {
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

export default function BalanceCard() {
  const { sdk, balanceSats, refreshBalance, onPaymentSucceeded } = useWallet();
  const [payments, setPayments] = useState<Payment[] | null>(null);

  const fetchAll = useCallback(async () => {
    if (!sdk) return;
    try {
      const res = await sdk.listPayments({ limit: 50, sortAscending: false });
      setPayments(res.payments ?? []);
    } catch {
      /* transient */
    }
  }, [sdk]);

  const refreshAll = useCallback(async () => {
    await Promise.all([refreshBalance(), fetchAll()]);
  }, [refreshBalance, fetchAll]);

  // Poll every 60 seconds.
  useEffect(() => {
    refreshAll();
    const id = setInterval(refreshAll, 60_000);
    return () => clearInterval(id);
  }, [refreshAll]);

  // Refresh when the window regains focus.
  useEffect(() => {
    const onFocus = () => refreshAll();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") refreshAll();
    });
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshAll]);

  // Refresh instantly when a payment comes in.
  useEffect(() => {
    return onPaymentSucceeded(() => {
      refreshAll();
    });
  }, [onPaymentSucceeded, refreshAll]);

  const series = payments ? buildBalanceSeries(payments) : [];

  return (
    <div className="balance-card">
      <div className="balance-row">
        <span className="balance-value">{balanceSats.toLocaleString()}</span>
        <span className="balance-unit">sats</span>
      </div>
      <Sparkline points={series} />
      <PaymentHistory payments={payments} />
    </div>
  );
}
