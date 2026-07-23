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

const CACHE_PREFIX = "btc-history-brl";

function validPoints(points: BtcPricePoint[]): boolean {
  return (
    points.length > 1 &&
    points.every(
      ({ timestamp, price }) =>
        Number.isFinite(timestamp) && Number.isFinite(price) && price > 0,
    )
  );
}

async function fetchFromAwesomeApi(range: Range): Promise<BtcPricePoint[]> {
  const response = await fetch(
    `https://economia.awesomeapi.com.br/json/daily/BTC-BRL/${range}`,
  );
  if (!response.ok) throw new Error(`AwesomeAPI ${response.status}`);

  const rows = (await response.json()) as { timestamp: string; bid: string }[];
  if (!Array.isArray(rows)) throw new Error("invalid AwesomeAPI data");

  const points = rows
    .map(({ timestamp, bid }) => ({
      timestamp: Number(timestamp) * 1_000,
      price: Number(bid),
    }))
    .sort((a, b) => a.timestamp - b.timestamp);

  if (!validPoints(points)) throw new Error("invalid AwesomeAPI prices");
  return points;
}

async function fetchFromCoinGecko(range: Range): Promise<BtcPricePoint[]> {
  const response = await fetch(
    `https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=brl&days=${range}`,
  );
  if (!response.ok) throw new Error(`CoinGecko ${response.status}`);

  const body = (await response.json()) as { prices?: [number, number][] };
  const points = (body.prices ?? []).map(([timestamp, price]) => ({
    timestamp,
    price,
  }));

  if (!validPoints(points)) throw new Error("invalid CoinGecko prices");
  return points;
}

export function useBtcHistory(range: Range) {
  const [data, setData] = useState<BtcPricePoint[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      let points: BtcPricePoint[];
      try {
        points = await fetchFromAwesomeApi(range);
      } catch {
        points = await fetchFromCoinGecko(range);
      }

      localStorage.setItem(`${CACHE_PREFIX}:${range}`, JSON.stringify(points));
      setData(points);
      setError(null);
    } catch {
      try {
        const cached = JSON.parse(
          localStorage.getItem(`${CACHE_PREFIX}:${range}`) ?? "null",
        ) as BtcPricePoint[] | null;
        if (cached && validPoints(cached)) {
          setData(cached);
          setError(null);
          return;
        }
      } catch {
        // Ignore invalid local cache.
      }
      setError("Não foi possível carregar o gráfico agora.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return { data, error, loading, refetch: fetchHistory };
}
