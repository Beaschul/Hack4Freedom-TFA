import { useCallback, useRef, useState } from "react";
import { decode as decodeBolt11 } from "light-bolt11-decoder";
import { useWallet } from "../hooks/useWallet";
import { useBtcPrice } from "../hooks/useBtcPrice";
import { confetti } from "../lib/confetti";

const SATS_PER_BTC = 100_000_000;
const MSATS_PER_SAT = 1_000n;

function bolt11AmountSats(input: string): number | null {
  try {
    const invoice = input.trim().replace(/^lightning:/i, "");
    const decoded = decodeBolt11(invoice);
    const amountSection = decoded.sections.find(
      (section) => section.name === "amount",
    );
    if (!amountSection) return null;

    const amountMsats = BigInt(amountSection.value);
    if (amountMsats <= 0n || amountMsats % MSATS_PER_SAT !== 0n) return null;

    const amountSats = Number(amountMsats / MSATS_PER_SAT);
    return Number.isSafeInteger(amountSats) ? amountSats : null;
  } catch {
    return null;
  }
}

function formatBrl(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function ReceiveInvoice({
  onPaid,
  initialAddress,
}: {
  onPaid?: () => void;
  initialAddress?: string;
}) {
  const { sdk, balanceSats } = useWallet();
  const { btcBrl } = useBtcPrice();
  const [address, setAddress] = useState(initialAddress ?? "");
  const [amount, setAmount] = useState<number | "">("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<"address" | "amount" | null>(
    null,
  );
  const [success, setSuccess] = useState<string | null>(null);

  const addressRef = useRef<HTMLInputElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);

  const amountNum = typeof amount === "number" ? amount : 0;
  const brlTotal = btcBrl ? (amountNum / SATS_PER_BTC) * btcBrl : null;

  const handleMax = useCallback(() => {
    setAmount(balanceSats);
    setFieldError(null);
  }, [balanceSats]);

  const handleAddressBlur = useCallback(() => {
    const invoiceAmount = bolt11AmountSats(address);
    if (invoiceAmount === null) return;

    setAmount(invoiceAmount);
    if (fieldError === "amount") setFieldError(null);
    if (error) setError(null);
  }, [address, error, fieldError]);

  const validateAndFocus = useCallback((): boolean => {
    if (!address.trim()) {
      setFieldError("address");
      setError("please enter a lightning address or invoice");
      addressRef.current?.focus();
      return false;
    }
    if (!amountNum || amountNum <= 0) {
      setFieldError("amount");
      setError("please enter an amount greater than 0");
      amountRef.current?.focus();
      return false;
    }
    if (amountNum > balanceSats) {
      setFieldError("amount");
      setError("amount exceeds your balance");
      amountRef.current?.focus();
      return false;
    }
    setFieldError(null);
    setError(null);
    return true;
  }, [address, amountNum, balanceSats]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!sdk) return;
      if (!validateAndFocus()) return;
      setBusy(true);
      setError(null);
      setSuccess(null);
      try {
        const parsed = await sdk.parse(address.trim());

        let payment;
        if (parsed.type === "lightningAddress") {
          const prepare = await sdk.prepareLnurlPay({
            amount: BigInt(amountNum),
            payRequest: parsed.payRequest,
          });
          const lnurlRes = await sdk.lnurlPay({ prepareResponse: prepare });
          payment = lnurlRes.payment;
        } else if (parsed.type === "lnurlPay") {
          const prepare = await sdk.prepareLnurlPay({
            amount: BigInt(amountNum),
            payRequest: parsed,
          });
          const lnurlRes = await sdk.lnurlPay({ prepareResponse: prepare });
          payment = lnurlRes.payment;
        } else if (parsed.type === "bolt11Invoice") {
          const prepare = await sdk.prepareSendPayment({
            paymentRequest: { type: "input", input: address.trim() },
            amount: BigInt(amountNum),
          });
          const sendRes = await sdk.sendPayment({ prepareResponse: prepare });
          payment = sendRes.payment;
        } else {
          setFieldError("address");
          setError(`unsupported address type: ${parsed.type}`);
          addressRef.current?.focus();
          return;
        }

        void payment;
        confetti();
        setSuccess(`Enviado ${amountNum} sats!`);
        onPaid?.();
        setAddress("");
        setAmount("");
      } catch (err) {
        const msg = String(err instanceof Error ? err.message : err);
        setError(msg);
        setFieldError("address");
        addressRef.current?.focus();
      } finally {
        setBusy(false);
      }
    },
    [sdk, address, amountNum, validateAndFocus, onPaid],
  );

  return (
    <section className="receive-section send-section">
      <form onSubmit={handleSubmit} className="send-form">
        <div
          className={`field ${fieldError === "address" ? "field-error" : ""}`}
        >
          <label htmlFor="address">lightning address</label>
          <input
            ref={addressRef}
            id="address"
            type="text"
            value={address}
            placeholder="user@domain.com or bolt11 invoice"
            autoFocus
            spellCheck={false}
            onBlur={handleAddressBlur}
            onChange={(e) => {
              setAddress(e.target.value);
              if (fieldError === "address") setFieldError(null);
              if (error) setError(null);
            }}
          />
        </div>

        <div
          className={`field ${fieldError === "amount" ? "field-error" : ""}`}
        >
          <label htmlFor="send-amount">QUANTIDADE (sats)</label>
          <div className="amount-row">
            <input
              ref={amountRef}
              id="send-amount"
              type="number"
              min={1}
              step={1}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value === "" ? "" : Number(e.target.value));
                if (fieldError === "amount") setFieldError(null);
                if (error) setError(null);
              }}
            />
            <button type="button" className="max-btn" onClick={handleMax}>
              max
            </button>
          </div>
        </div>

        <div className="send-total">
          <div className="total-row">
            <span className="total-label">total</span>
            <span className="total-value">
              {amountNum.toLocaleString()} sats
            </span>
          </div>
          {brlTotal !== null && (
            <div className="total-row">
              <span className="total-label"></span>
              <span className="total-fiat">{formatBrl(brlTotal)}</span>
            </div>
          )}
        </div>

        <button type="submit" className="invoice-btn">
          {busy ? "ENVIANDO…" : "ENVIAR"}
        </button>
      </form>

      {error && <div className="error-banner show">{error}</div>}
      {success && (
        <div className="success show">
          <h2>pagamento enviado!! 🎉</h2>
          <p>{success}</p>
        </div>
      )}
    </section>
  );
}
