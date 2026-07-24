import { useState } from "react";
import Title from "../components/Title";
import PriceChart from "../components/PriceChart";
import { useBtcHistory, RANGES, type Range } from "../hooks/useBtcHistory";

interface Exchange {
  name: string;
  icon: string;
  method: "Pix" | "Credit Card";
  fee: string;
  lightning: boolean;
  url: string;
  color: string;
}

const EXCHANGES: Exchange[] = [
  {
    name: "Bitso",
    icon: "🟠",
    method: "Pix",
    fee: "~0.99%",
    lightning: false,
    url: "https://bitso.com",
    color: "#611741",
  },
  {
    name: "Binance BR",
    icon: "🟡",
    method: "Pix",
    fee: "~0.5-1%",
    lightning: false,
    url: "https://www.binance.com/pt-BR",
    color: "#404957",
  },
  {
    name: "Foxbit",
    icon: "🦊",
    method: "Pix",
    fee: "~0.5%",
    lightning: false,
    url: "https://foxbit.com.br",
    color: "#365B50",
  },
  {
    name: "Strike",
    icon: "⚡",
    method: "Pix",
    fee: "~free",
    lightning: true,
    url: "https://strike.me",
    color: "#3D1B4C",
  },
  {
    name: "MoonPay",
    icon: "🌙",
    method: "Credit Card",
    fee: "~3-5%",
    lightning: false,
    url: "https://www.moonpay.com",
    color: "#663322",
  },
  {
    name: "Bitllen",
    icon: "🔗",
    method: "Pix",
    fee: "varia",
    lightning: true,
    url: "https://bitllen.com",
    color: "#611741",
  },
];

export default function InvestPage(_props: { onBack: () => void }) {
  const [range, setRange] = useState<Range>("180");
  const { data, error, loading, refetch } = useBtcHistory(range);

  return (
    <>
      <div className="wallet-radial-bg" />
      <div className="wallet-radial-bg-mask" />
      <Title>Investir</Title>

      <main className="card card-with-title wallet-page-card">
        <section className="receive-section invest-section">
          <div className="invest-header">
            <h2 className="invest-title">Bitcoin (BTC)</h2>
            <p className="invest-subtitle">preço em BRL</p>
          </div>

          <div className="range-tabs">
            {RANGES.map((r) => (
              <button
                key={r.key}
                className={`partner-filter ${range === r.key ? "active" : ""}`}
                type="button"
                onClick={() => setRange(r.key)}
              >
                {r.label}
              </button>
            ))}
          </div>

          {loading && !data && <p className="history-empty">loading chart…</p>}
          {error && (
            <div className="error-banner chart-error show">
              <span>{error}</span>
              <button type="button" onClick={refetch} disabled={loading}>
                tentar novamente
              </button>
            </div>
          )}
          {data && data.length > 0 && <PriceChart data={data} />}

          <div className="invest-insight">
            <p>
              {data && data.length > 1
                ? (() => {
                    const pct =
                      ((data[data.length - 1].price - data[0].price) /
                        data[0].price) *
                      100;
                    if (pct > 0)
                      return `Bitcoin subiu ${pct.toFixed(1)}% neste período. Considerando comprar mais? 📈`;
                    return `Bitcoin caiu ${Math.abs(pct).toFixed(1)}% neste período. Pode ser uma boa oportunidade de compra. 📉`;
                  })()
                : "carregando dados…"}
            </p>
          </div>
        </section>

        <section className="receive-section buy-section">
          <div className="invest-header">
            <h2 className="invest-title">Comprar Bitcoin</h2>
            <p className="invest-subtitle">com Pix ou cartão de crédito</p>
          </div>

          <ul className="partner-list">
            {EXCHANGES.map((ex) => (
              <li key={ex.name} className="partner-card">
                <span
                  className="partner-icon"
                  style={{
                    background: `linear-gradient(135deg, ${ex.color}, ${ex.color}99)`,
                  }}
                >
                  {ex.icon}
                </span>
                <div className="partner-info">
                  <span className="partner-name">
                    {ex.name}
                    {ex.lightning && (
                      <span className="lightning-badge">⚡ Lightning</span>
                    )}
                  </span>
                  <span className="partner-desc">
                    {ex.method} · taxa {ex.fee}
                  </span>
                </div>
                <a
                  className="partner-link"
                  href={ex.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  comprar →
                </a>
              </li>
            ))}
          </ul>

          <div className="invest-insight">
            <p>
              💡 Dica: compre Bitcoin na exchange, faça o saque on-chain para
              sua carteira Spark. O Breez SDK converte automaticamente para
              Lightning.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
