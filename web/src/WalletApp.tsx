import { useCallback, useEffect, useRef, useState } from "react";
import { decode as decodeBolt11 } from "light-bolt11-decoder";
import QRCode from "qrcode";
import { useWallet } from "./wallet";
import { confetti } from "./confetti";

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
    return decoded.sections.find((s) => s.name === "payment_hash")?.value?.toLowerCase() ?? null;
  } catch {
    return null;
  }
}

export default function WalletApp() {
  const { sdk, balanceSats, refreshBalance, disconnect, onPaymentSucceeded } = useWallet();
  const [amount, setAmount] = useState(21);
  const [busy, setBusy] = useState(false);
  const [invoice, setInvoice] = useState<ActiveInvoice | null>(null);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Track the active invoice's hash so the event callback can match it.
  const activeHash = useRef<string | null>(null);
  activeHash.current = invoice?.hash ?? null;

  // Real-time: SDK fires paymentSucceeded → callback checks if it's our invoice.
  useEffect(() => {
    return onPaymentSucceeded((hash) => {
      if (activeHash.current && hash === activeHash.current) {
        setPaid(true);
        confetti();
        refreshBalance();
      }
    });
  }, [onPaymentSucceeded, refreshBalance]);

  // Fallback: poll listPayments every 3s in case an event is missed.
  useEffect(() => {
    if (!invoice || paid || !invoice.hash || !sdk) return;
    let active = true;

    const poll = async () => {
      try {
        const res = await sdk.listPayments({ statusFilter: ["completed"], limit: 50 });
        if (!active) return;
        const match = (res.payments || []).some((p) => {
          const d = p.details;
          if (!d || (d.type !== "lightning" && d.type !== "spark")) return false;
          return d.htlcDetails?.paymentHash?.toLowerCase() === invoice.hash!.toLowerCase();
        });
        if (match) {
          setPaid(true);
          confetti();
          refreshBalance();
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
  }, [invoice, paid, sdk, refreshBalance]);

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
        const qr = await QRCode.toDataURL(`lightning:${invoiceStr.toUpperCase()}`, {
          errorCorrectionLevel: "M",
          margin: 2,
          scale: 6,
        });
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
      <div className="sparkle" style={{ top: "8%", left: "8%" }}>🌸</div>
      <div className="sparkle" style={{ top: "15%", right: "10%", animationDelay: "-2s" }}>✨</div>
      <div className="sparkle" style={{ bottom: "12%", left: "12%", animationDelay: "-4s" }}>💖</div>
      <div className="sparkle" style={{ bottom: "20%", right: "8%", animationDelay: "-1s" }}>⚡</div>
      <div className="sparkle" style={{ top: "45%", left: "4%", animationDelay: "-3s" }}>🎀</div>
      <div className="sparkle" style={{ top: "55%", right: "4%", animationDelay: "-5s" }}>✨</div>

      <main className="card">
        <h1>⚡ spark wallet 🎀</h1>
        <p className="subtitle">kawaii mainnet Lightning · Breez SDK (Spark)</p>

        <button
          className="balance"
          type="button"
          title="tap to refresh"
          onClick={() => {
            refreshBalance();
          }}
        >
          💰 balance: <span>{balanceSats}</span> sats
        </button>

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
              waiting for payment<span className="dots" />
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

        <p className="footer-note">
          non-custodial · your mnemonic controls this wallet · back it up!
        </p>

        <button className="secondary lock-btn" type="button" onClick={disconnect}>
          🔒 lock wallet
        </button>
      </main>

      <canvas id="confetti" />
    </>
  );
}
