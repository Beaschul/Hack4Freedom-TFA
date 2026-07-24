import type { Payment } from "@breeztech/breez-sdk-spark";
import { ArrowBigUp, ArrowBigDown, Sparkle } from "lucide-react";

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
  if (d.type === "spark")
    return d.invoiceDetails?.description || "spark payment";
  if (d.type === "token") return "token transfer";
  if (d.type === "deposit") return "on-chain deposit";
  if (d.type === "withdraw") return "on-chain withdraw";
  return p.method;
}

export default function PaymentHistory({
  payments,
}: {
  payments: Payment[] | null;
}) {
  return (
    <section className="history-section">
      <div className="history-header">
        <div className="history-header-left">
          <Sparkle
            className="history-header-icon"
            size={16}
            strokeWidth={2.5}
          />
          <h2 className="history-title">transações</h2>
        </div>
      </div>
      {!payments || payments.length === 0 ? (
        <p className="history-empty">no transactions yet 💫</p>
      ) : (
        <ul className="history-list">
          {payments.map((p) => {
            const isReceive = p.paymentType === "receive";
            const amount = Number(p.amount ?? 0);
            const status = p.status;
            const DirIcon = isReceive ? ArrowBigDown : ArrowBigUp;
            return (
              <li key={p.id} className={`history-item ${status}`}>
                <DirIcon className="history-dir" size={24} strokeWidth={2.5} />
                <div className="history-info">
                  <span className="history-type">
                    {isReceive ? "recebido" : "enviado"}
                  </span>
                  <span className="history-desc">{getDescription(p)}</span>
                </div>
                <div className="history-amount">
                  <span
                    className={`history-value ${isReceive ? "recv" : "send"}`}
                  >
                    {isReceive ? "+" : "−"}
                    {amount} sats
                  </span>
                  {status !== "completed" ? (
                    <span className={`history-status ${status}`}>{status}</span>
                  ) : (
                    <span className="history-time">
                      {formatDate(p.timestamp)}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
