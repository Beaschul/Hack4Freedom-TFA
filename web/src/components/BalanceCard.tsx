import { useWallet } from "../hooks/useWallet";
import type { Payment } from "@breeztech/breez-sdk-spark";
import Sparkline from "./Sparkline";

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

export default function BalanceCard({ payments }: { payments: Payment[] | null }) {
  const { balanceSats } = useWallet();
  const series = payments ? buildBalanceSeries(payments) : [];

  return (
    <div className="balance-card">
      <div className="balance-row">
        <span className="balance-value">{balanceSats.toLocaleString()}</span>
        <span className="balance-unit">sats</span>
      </div>
      <Sparkline points={series} />
    </div>
  );
}
