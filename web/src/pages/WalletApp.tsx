import { useCallback, useEffect, useRef, useState } from "react";
import { decode as decodeBolt11 } from "light-bolt11-decoder";
import QRCode from "qrcode";
import type { Payment } from "@breeztech/breez-sdk-spark";
import { useWallet } from "../hooks/useWallet";
import { confetti } from "../lib/confetti";
import BalanceCard from "../components/BalanceCard";
import PaymentHistory from "../components/PaymentHistory";

interface ActiveInvoice {
  invoice: string;
  hash: string | null;
  feeSats: number;
  qr: string;
  amountSats: number;
}

function paymentHashOf(bolt11: string): string | null {
  try {
    const decoded = decodeBolt11(bolt11);
    return (
      decoded.sections
        .find((s) => s.name === "payment_hash")
        ?.value?.toLowerCase() ?? null
    );
  } catch {
    return null;
  }
}

export default function WalletApp() {
  const { sdk, refreshBalance, disconnect, onPaymentSucceeded } = useWallet();
  const [amount, setAmount] = useState(21);
  const [busy, setBusy] = useState(false);
  const [invoice, setInvoice] = useState<ActiveInvoice | null>(null);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [payments, setPayments] = useState<Payment[] | null>(null);

  // Fetch payment history for sparkline + list.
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

  // Track the active invoice's hash so the event callback can match it.
  const activeHash = useRef<string | null>(null);
  activeHash.current = invoice?.hash ?? null;

  // Real-time: SDK fires paymentSucceeded → callback checks if it's our invoice.
  useEffect(() => {
    return onPaymentSucceeded((hash) => {
      refreshAll();
      if (activeHash.current && hash === activeHash.current) {
        setPaid(true);
        confetti();
      }
    });
  }, [onPaymentSucceeded, refreshAll]);

  // Fallback: poll listPayments every 3s in case an event is missed.
  useEffect(() => {
    if (!invoice || paid || !invoice.hash || !sdk) return;
    let active = true;

    const poll = async () => {
      try {
        const res = await sdk.listPayments({
          statusFilter: ["completed"],
          limit: 50,
        });
        if (!active) return;
        const match = (res.payments || []).some((p) => {
          const d = p.details;
          if (!d || (d.type !== "lightning" && d.type !== "spark"))
            return false;
          return (
            d.htlcDetails?.paymentHash?.toLowerCase() ===
            invoice.hash!.toLowerCase()
          );
        });
        if (match) {
          setPaid(true);
          confetti();
          refreshAll();
        }
      } catch {
        /* transient */
      }
    };

    const id = setInterval(poll, 3000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [invoice, paid, sdk, refreshAll]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!sdk) return;
      setBusy(true);
      setError(null);
      setPaid(false);
      try {
        const response = await sdk.receivePayment({
          paymentMethod: {
            type: "bolt11Invoice",
            description: "spark boilerplate invoice",
            amountSats: amount,
            expirySecs: 3600,
            paymentHash: undefined,
          },
        });
        const invoiceStr = response.paymentRequest;
        const hash = paymentHashOf(invoiceStr);
        const qr = await QRCode.toDataURL(
          `lightning:${invoiceStr.toUpperCase()}`,
          {
            errorCorrectionLevel: "M",
            margin: 2,
            scale: 6,
          },
        );
        setInvoice({
          invoice: invoiceStr,
          hash,
          feeSats: Number(response.fee ?? 0),
          qr,
          amountSats: amount,
        });
      } catch (err) {
        setError(String(err instanceof Error ? err.message : err));
      } finally {
        setBusy(false);
      }
    },
    [sdk, amount],
  );

  async function handleCopy() {
    if (!invoice) return;
    await navigator.clipboard.writeText(invoice.invoice);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function handleAgain() {
    setInvoice(null);
    setPaid(false);
  }

  return (
    <>
      <main className="card">
        <h1>Minha Carteira</h1>

        <BalanceCard payments={payments} />

        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="amount">amount (sats)</label>
            <input
              id="amount"
              type="number"
              min={1}
              step={1}
              value={amount}
              required
              onChange={(e) => setAmount(Number(e.target.value))}
            />
          </div>
          <button type="submit" disabled={busy}>
            make an invoice 🧾💕
          </button>
        </form>

        {error && <div className="error-banner show">{error}</div>}

        {invoice && !paid && (
          <div className="qr-zone show">
            <div className="qr-frame">
              <img src={invoice.qr} alt="Lightning invoice QR code" />
            </div>
            <p className="waiting">
              waiting for payment
              <span className="dots" />
            </p>
            <button className="copy-link" type="button" onClick={handleCopy}>
              {copied ? "copied! ✓" : "copy invoice"}
            </button>
          </div>
        )}

        {paid && invoice && (
          <div className="success show">
            <img src="/cat.png" alt="The 1-sat cat celebrates your payment" />
            <h2>payment received!! 🎉</h2>
            <p>{invoice.amountSats} sats are in the wallet, nya~</p>
            <button className="again" type="button" onClick={handleAgain}>
              make another 💕
            </button>
          </div>
        )}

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
