import { useCallback, useEffect, useState } from "react";
import Title from "../components/Title";

const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

interface Plan {
  id: string;
  name: string;
  category: string;
  description: string;
  discount: string;
  icon: string;
  color: string;
  link: string;
}

const FILTERS = ["all", "Life", "Health", "Income", "Solidarity"] as const;
type Filter = (typeof FILTERS)[number];

export default function SeguroPage(_props: { onBack: () => void }) {
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  const fetchPlans = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/seguros`);
      if (!res.ok) throw new Error(`failed (${res.status})`);
      const data = (await res.json()) as { plans: Plan[] };
      setPlans(data.plans ?? []);
      setError(null);
    } catch (err) {
      setError(String(err instanceof Error ? err.message : err));
    }
  }, []);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const filtered = plans?.filter(
    (p) => filter === "all" || p.category === filter,
  );

  return (
    <>
      <div className="wallet-radial-bg" />
      <div className="wallet-radial-bg-mask" />
      <Title>Seguro</Title>

      <main className="card card-with-title wallet-page-card">
        <section className="receive-section partners-section">
          <p className="health-intro">
            Seguros que aceitam Bitcoin e Lightning — proteção privada,
            sem banco no caminho.
          </p>

          {error && <div className="error-banner show">{error}</div>}

          {!error && !plans && (
            <p className="history-empty">carregando planos…</p>
          )}

          {plans && (
            <>
              <div className="partner-filters">
                {FILTERS.map((f) => (
                  <button
                    key={f}
                    className={`partner-filter ${filter === f ? "active" : ""}`}
                    type="button"
                    onClick={() => setFilter(f)}
                  >
                    {f === "all" ? "todos" : f}
                  </button>
                ))}
              </div>

              <ul className="partner-list">
                {filtered?.map((p) => (
                  <li key={p.id} className="partner-card">
                    <span
                      className="partner-icon"
                      style={{
                        background: `linear-gradient(135deg, ${p.color}, ${p.color}99)`,
                      }}
                    >
                      {p.icon}
                    </span>
                    <div className="partner-info">
                      <span className="partner-name">{p.name}</span>
                      <span className="partner-desc">{p.description}</span>
                    </div>
                    <div className="partner-deal">
                      <span className="partner-discount">{p.discount}</span>
                      <span className="partner-category">{p.category}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <p className="footer-note">
                privado · sem burocracia · pague em sats
              </p>
            </>
          )}
        </section>
      </main>
    </>
  );
}
