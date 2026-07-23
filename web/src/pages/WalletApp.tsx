import { useCallback, useEffect, useState } from "react";
import type { Payment } from "@breeztech/breez-sdk-spark";
import { useWallet } from "../hooks/useWallet";
import BalanceCard from "../components/BalanceCard";
import ReceiveInvoice from "../components/ReceiveInvoice";
import PaymentHistory from "../components/PaymentHistory";

export default function WalletApp() {
  const { sdk, refreshBalance, disconnect, onPaymentSucceeded } = useWallet();
  const [payments, setPayments] = useState<Payment[] | null>(null);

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

  // Poll every 60s + refresh on window focus.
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

  // Refresh instantly when a payment comes in.
  useEffect(() => {
    return onPaymentSucceeded(() => {
      refreshAll();
    });
  }, [onPaymentSucceeded, refreshAll]);

  return (
    <>
      <main className="card">
        <h1>Minha Carteira</h1>

        <BalanceCard payments={payments} />

        <ReceiveInvoice onPaid={refreshAll} />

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
