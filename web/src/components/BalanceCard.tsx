import { useWallet } from "../hooks/useWallet";
import { useBtcPrice } from "../hooks/useBtcPrice";
import type { Payment } from "@breeztech/breez-sdk-spark";
import Sparkline from "./Sparkline";

const SATS_PER_BTC = 100_000_000;

function formatBrl(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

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
  const { btcBrl } = useBtcPrice();
  const series = payments ? buildBalanceSeries(payments) : [];

  const brlValue = btcBrl ? (balanceSats / SATS_PER_BTC) * btcBrl : null;

  return (
    <div className="balance-card">
      <div className="balance-text">
        <div className="balance-row">
          <span className="balance-value">{balanceSats.toLocaleString()}</span>
          <div className="balance-column">
            <span className="balance-unit">sats</span>
            {brlValue !== null && (
              <p className="balance-fiat">= {formatBrl(brlValue)}</p>
            )}
          </div>
        </div>
      </div>

      <div className="balance-chart">
        <Sparkline points={series} />
      </div>
    </div>
  );
}
