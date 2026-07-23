import { useCallback, useEffect, useState } from "react";
import { useWallet } from "./wallet";
import type { Payment } from "@breeztech/breez-sdk-spark";

function formatDate(timestamp: number): string {
  const ms = timestamp > 1e12 ? timestamp : timestamp * 1000;
  const d = new Date(ms);
  const now = Date.now();
  const diffMs = now - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function getDescription(p: Payment): string {
  const d = p.details;
  if (!d) return p.method;
  if (d.type === "lightning") return d.description || "lightning payment";
  if (d.type === "spark") return d.invoiceDetails?.description || "spark payment";
  if (d.type === "token") return "token transfer";
  if (d.type === "deposit") return "on-chain deposit";
  if (d.type === "withdraw") return "on-chain withdraw";
  return p.method;
}

export default function PaymentHistory() {
  const { sdk, onPaymentSucceeded } = useWallet();
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = useCallback(async () => {
    if (!sdk) return;
    setLoading(true);
    try {
      const res = await sdk.listPayments({ limit: 50, sortAscending: false });
      setPayments(res.payments ?? []);
      setError(null);
    } catch (err) {
      setError(String(err instanceof Error ? err.message : err));
    } finally {
      setLoading(false);
    }
  }, [sdk]);

  useEffect(() => {
    fetchPayments();
    const id = setInterval(fetchPayments, 10000);
    return () => clearInterval(id);
  }, [fetchPayments]);

  // Refresh when a new payment comes in.
  useEffect(() => {
    return onPaymentSucceeded(() => {
      fetchPayments();
    });
  }, [onPaymentSucceeded, fetchPayments]);

  if (loading && !payments) return <p className="history-empty">loading…</p>;
  if (error) return <p className="history-empty">{error}</p>;
  if (!payments || payments.length === 0)
    return <p className="history-empty">no transactions yet 💫</p>;

  return (
    <ul className="history-list">
      {payments.map((p) => {
        const isReceive = p.paymentType === "receive";
        const amount = Number(p.amount ?? 0);
        const status = p.status;
        return (
          <li key={p.id} className={`history-item ${status}`}>
            <span className={`history-dir ${isReceive ? "recv" : "send"}`}>
              {isReceive ? "↓" : "↑"}
            </span>
            <div className="history-info">
              <span className="history-desc">{getDescription(p)}</span>
              <span className="history-time">{formatDate(p.timestamp)}</span>
            </div>
            <div className="history-amount">
              <span className={`history-value ${isReceive ? "recv" : "send"}`}>
                {isReceive ? "+" : "−"}
                {amount} sats
              </span>
              {status !== "completed" && (
                <span className={`history-status ${status}`}>{status}</span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
