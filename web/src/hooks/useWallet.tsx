import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import initBreezSDK, {
  connect as breezConnect,
  defaultConfig,
  type BreezSdk,
  type SdkEvent,
} from "@breeztech/breez-sdk-spark";

export type WalletStatus = "setup" | "connecting" | "connected" | "error";

interface WalletContextValue {
  status: WalletStatus;
  error: string | null;
  balanceSats: number;
  sdk: BreezSdk | null;
  connect: (mnemonic: string) => Promise<void>;
  disconnect: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  onPaymentSucceeded: (callback: (paymentHash: string) => void) => () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

let wasmInitialized = false;

export function WalletProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<WalletStatus>("setup");
  const [error, setError] = useState<string | null>(null);
  const [balanceSats, setBalanceSats] = useState(0);
  const [sdk, setSdk] = useState<BreezSdk | null>(null);

  const sdkRef = useRef<BreezSdk | null>(null);
  const paymentCallbacks = useRef<Set<(hash: string) => void>>(new Set());

  const refreshBalance = useCallback(async () => {
    if (!sdkRef.current) return;
    const info = await sdkRef.current.getInfo({});
    setBalanceSats(Number(info.balanceSats ?? 0));
  }, []);

  const connect = useCallback(
    async (mnemonic: string) => {
      setStatus("connecting");
      setError(null);
      try {
        const apiKey = import.meta.env.VITE_BREEZ_API_KEY;
        if (!apiKey) throw new Error("VITE_BREEZ_API_KEY not set — copy .env.example to .env");

        if (!wasmInitialized) {
          await initBreezSDK();
          wasmInitialized = true;
        }

        const config = defaultConfig("mainnet");
        config.apiKey = apiKey;

        const instance = await breezConnect({
          config,
          seed: { type: "mnemonic", mnemonic: mnemonic.trim(), passphrase: undefined },
          storageDir: "spark-wallet",
        });

        await instance.addEventListener({
          onEvent: (event: SdkEvent) => {
            console.log(`sdk event: ${event.type}`);
            if (event.type === "paymentSucceeded") {
              const details = event.payment.details;
              const hash =
                details && (details.type === "lightning" || details.type === "spark")
                  ? details.htlcDetails?.paymentHash?.toLowerCase()
                  : undefined;
              if (hash) {
                paymentCallbacks.current.forEach((cb) => cb(hash));
              }
            }
          },
        });

        sdkRef.current = instance;
        setSdk(instance);
        await refreshBalance();
        setStatus("connected");
      } catch (err) {
        setError(String(err instanceof Error ? err.message : err));
        setStatus("error");
      }
    },
    [refreshBalance],
  );

  const disconnect = useCallback(async () => {
    if (sdkRef.current) {
      try {
        await sdkRef.current.disconnect();
      } catch {
        /* ignore */
      }
      sdkRef.current = null;
    }
    setSdk(null);
    setBalanceSats(0);
    setStatus("setup");
  }, []);

  const onPaymentSucceeded = useCallback((callback: (hash: string) => void) => {
    paymentCallbacks.current.add(callback);
    return () => {
      paymentCallbacks.current.delete(callback);
    };
  }, []);

  return (
    <WalletContext.Provider
      value={{ status, error, balanceSats, sdk, connect, disconnect, refreshBalance, onPaymentSucceeded }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within a WalletProvider");
  return ctx;
}
