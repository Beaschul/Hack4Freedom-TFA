import { useCallback, useEffect, useState } from "react";

export interface BtcPricePoint {
  timestamp: number;
  price: number;
}

export type Range = "30" | "90" | "180" | "365";

export const RANGES: { key: Range; label: string }[] = [
  { key: "30", label: "1M" },
  { key: "90", label: "3M" },
  { key: "180", label: "6M" },
  { key: "365", label: "1Y" },
];

export function useBtcHistory(range: Range) {
  const [data, setData] = useState<BtcPricePoint[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=brl&days=${range}`,
      );
      if (!res.ok) throw new Error(`API ${res.status}`);
      const json = (await res.json()) as { prices: [number, number][] };
      const points: BtcPricePoint[] = json.prices.map(([ts, price]) => ({
        timestamp: ts,
        price,
      }));
      setData(points);
      setError(null);
    } catch (err) {
      setError(String(err instanceof Error ? err.message : err));
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return { data, error, loading, refetch: fetchHistory };
}
