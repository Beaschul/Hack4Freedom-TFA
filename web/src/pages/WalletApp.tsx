import { useCallback, useEffect, useState } from "react";
import type { Payment } from "@breeztech/breez-sdk-spark";
import {
  ArrowBigUp,
  ArrowBigDown,
  Camera,
  Lock,
  // Receipt,
  // Home,
  // MapPin,
  type LucideIcon,
} from "lucide-react";
import { useWallet } from "../hooks/useWallet";
import type { MenuItem } from "../components/HamburgerMenu";
import BalanceCard from "../components/BalanceCard";
import PaymentHistory from "../components/PaymentHistory";
import Title from "../components/Title";
import SendPage from "./SendPage";
import ReceivePage from "./ReceivePage";
import ScanPage from "./ScanPage";

type Page = "main" | "send" | "receive" | "scan";

const ACTIONS: { key: Page; label: string; icon: LucideIcon }[] = [
  { key: "send", label: "Send", icon: ArrowBigUp },
  { key: "receive", label: "Receive", icon: ArrowBigDown },
  { key: "scan", label: "Scan", icon: Camera },
];

// const BOTTOM_NAV: { key: MenuItem; label: string; icon: LucideIcon }[] = [
//   { key: "invest", label: "Taxa", icon: Receipt },
//   { key: "home", label: "Home", icon: Home },
//   { key: "partners", label: "Mapa", icon: MapPin },
// ];

export default function WalletApp({
  onNavigate,
}: {
  onNavigate?: (item: MenuItem) => void;
}) {
  void onNavigate; // TODO: wire up once bottom-nav below is re-enabled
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
      <div className="wallet-radial-bg" />
      <div className="wallet-radial-bg-mask" />
      <Title>Minha Carteira</Title>

      <main className="card card-with-title">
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
              <span className="action-icon-circle">
                <a.icon className="action-icon" size={22} strokeWidth={2.5} />
              </span>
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
          <Lock size={14} strokeWidth={2.5} /> lock wallet
        </button>
        {/* 
        <nav className="bottom-nav">
          {BOTTOM_NAV.map((item) => (
            <button
              key={item.key}
              className="bottom-nav-btn"
              type="button"
              onClick={() => onNavigate?.(item.key)}
            >
              <span className="bottom-nav-icon-box">
                <item.icon className="bottom-nav-icon" size={20} strokeWidth={2.5} />
              </span>
              <span className="bottom-nav-label">{item.label}</span>
            </button>
          ))}
        </nav> */}
      </main>

      <canvas id="confetti" />
    </>
  );
}
