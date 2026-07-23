import { useCallback, useEffect, useState } from "react";
import type { Payment } from "@breeztech/breez-sdk-spark";
import { useWallet } from "../hooks/useWallet";
import BalanceCard from "../components/BalanceCard";
import PaymentHistory from "../components/PaymentHistory";
import SendPage from "./SendPage";
import ReceivePage from "./ReceivePage";
import ScanPage from "./ScanPage";

type Page = "main" | "send" | "receive" | "scan";

const ACTIONS: { key: Page; label: string; icon: string }[] = [
  { key: "send", label: "Send", icon: "↑" },
  { key: "receive", label: "Receive", icon: "↓" },
  { key: "scan", label: "Scan", icon: "📷" },
];

export default function WalletApp() {
  const { sdk, refreshBalance, disconnect, onPaymentSucceeded } = useWallet();
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [page, setPage] = useState<Page>("main");
  const [scannedAddress, setScannedAddress] = useState<string | undefined>(undefined);

  const fetchPayments = useCallback(async () => {
    if (!sdk) return;
    try {
      const res = await sdk.listPayments({ limit: 50, sortAscending: false });
      setPayments(res.payments ?? []);
    } catch {
      /* transient */
    }
  }, [sdk]);

  const refreshAll = useCallback(async () => {
    await Promise.all([refreshBalance(), fetchPayments()]);
  }, [refreshBalance, fetchPayments]);

  useEffect(() => {
    refreshAll();
    const id = setInterval(refreshAll, 60_000);
    return () => clearInterval(id);
  }, [refreshAll]);

  useEffect(() => {
    const onFocus = () => refreshAll();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") refreshAll();
    });
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshAll]);

  useEffect(() => {
    return onPaymentSucceeded(() => {
      refreshAll();
    });
  }, [onPaymentSucceeded, refreshAll]);

  if (page === "send")
    return (
      <SendPage
        onBack={() => setPage("main")}
        onPaid={refreshAll}
        initialAddress={scannedAddress}
      />
    );
  if (page === "receive")
    return <ReceivePage onBack={() => setPage("main")} onPaid={refreshAll} />;
  if (page === "scan")
    return (
      <ScanPage
        onBack={() => setPage("main")}
        onScan={(data) => {
          setScannedAddress(data);
          setPage("send");
        }}
      />
    );

  return (
    <>
      <main className="card">
        <h1>Minha Carteira</h1>

        <BalanceCard payments={payments} />

        <div className="action-bar">
          {ACTIONS.map((a) => (
            <button
              key={a.key}
              className="action-btn"
              type="button"
              onClick={() => {
                setScannedAddress(undefined);
                setPage(a.key);
              }}
            >
              <span className="action-icon">{a.icon}</span>
              <span className="action-label">{a.label}</span>
            </button>
          ))}
        </div>

        <PaymentHistory payments={payments} />

        <p className="footer-note">
          non-custodial · your mnemonic controls this wallet · back it up!
        </p>

        <button
          className="secondary lock-btn"
          type="button"
          onClick={disconnect}
        >
          🔒 lock wallet
        </button>
      </main>

      <canvas id="confetti" />
    </>
  );
}
