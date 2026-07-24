import { useCallback, useEffect, useRef, useState } from "react";
import { decode as decodeBolt11 } from "light-bolt11-decoder";
import QRCode from "qrcode";
import { useWallet } from "../hooks/useWallet";
import { confetti } from "../lib/confetti";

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

export default function ReceivePayment({ onPaid }: { onPaid?: () => void }) {
  const { sdk, onPaymentSucceeded } = useWallet();
  const [amount, setAmount] = useState(21);
  const [busy, setBusy] = useState(false);
  const [invoice, setInvoice] = useState<ActiveInvoice | null>(null);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const activeHash = useRef<string | null>(null);
  activeHash.current = invoice?.hash ?? null;

  useEffect(() => {
    return onPaymentSucceeded((hash) => {
      if (activeHash.current && hash === activeHash.current) {
        setPaid(true);
        confetti();
        onPaid?.();
      }
    });
  }, [onPaymentSucceeded, onPaid]);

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
          onPaid?.();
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
  }, [invoice, paid, sdk, onPaid]);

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
    <section className="receive-section receive-payment-section">
      <form onSubmit={handleSubmit}>
        <div className="field">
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
        <button className="invoice-btn" type="submit" disabled={busy}>
          FAZER UM INVOICE
        </button>
      </form>

      {error && <div className="error-banner show">{error}</div>}

      {invoice && !paid && (
        <div className="qr-zone show">
          <div className="qr-frame">
            <img src={invoice.qr} alt="Lightning invoice QR code" />
          </div>
          <p className="waiting">
            aguardando pagamento
            <span className="dots" />
          </p>
          <button className="copy-link" type="button" onClick={handleCopy}>
            {copied ? "copiado! ✓" : "copiar invoice"}
          </button>
        </div>
      )}

      {paid && invoice && (
        <div className="success show">
          <img src="/cat.png" alt="The 1-sat cat celebrates your payment" />
          <h2>Pagamento Recebido!! 🎉</h2>
          <p>{invoice.amountSats} sats já estão na sua wallet, nya~</p>
          <button
            className="invoice-btn"
            type="button"
            onClick={handleAgain}
            style={{ marginTop: 20 }}
          >
            faça outra 💕
          </button>
        </div>
      )}
    </section>
  );
}
