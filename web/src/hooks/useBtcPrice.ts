import { useCallback, useEffect, useState } from "react";

// Fetches BTC price in BRL from CoinGecko (free, no key, CORS-enabled).
// Returns the price per 1 BTC in BRL. Refreshes every 60s + on focus.
export function useBtcPrice() {
  const [btcBrl, setBtcBrl] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchPrice = useCallback(async () => {
    try {
      const res = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=brl",
      );
      if (!res.ok) throw new Error(`price API ${res.status}`);
      const data = (await res.json()) as { bitcoin?: { brl?: number } };
      const price = data?.bitcoin?.brl;
      if (typeof price === "number") {
        setBtcBrl(price);
        setError(null);
      }
    } catch (err) {
      setError(String(err instanceof Error ? err.message : err));
    }
  }, []);

  useEffect(() => {
    fetchPrice();
    const id = setInterval(fetchPrice, 60_000);
    return () => clearInterval(id);
  }, [fetchPrice]);

  useEffect(() => {
    const onFocus = () => fetchPrice();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [fetchPrice]);

  return { btcBrl, error };
}
