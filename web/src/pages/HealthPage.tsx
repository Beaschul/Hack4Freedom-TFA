import { useCallback, useEffect, useState } from "react";
import Title from "../components/Title";

const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

interface Place {
  id: string;
  name: string;
  category: string;
  description: string;
  discount: string;
  icon: string;
  color: string;
  link: string;
}

const FILTERS = ["all", "Clinics", "Pharmacy", "Mental Health", "Reproductive Care"] as const;
type Filter = (typeof FILTERS)[number];

export default function HealthPage(_props: { onBack: () => void }) {
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  const fetchPlaces = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/health-places`);
      if (!res.ok) throw new Error(`failed (${res.status})`);
      const data = (await res.json()) as { places: Place[] };
      setPlaces(data.places ?? []);
      setError(null);
    } catch (err) {
      setError(String(err instanceof Error ? err.message : err));
    }
  }, []);

  useEffect(() => {
    fetchPlaces();
  }, [fetchPlaces]);

  const filtered = places?.filter(
    (p) => filter === "all" || p.category === filter,
  );

  return (
    <>
      <div className="wallet-radial-bg" />
      <div className="wallet-radial-bg-mask" />
      <Title>Saúde</Title>

      <main className="card card-with-title wallet-page-card">
        <section className="receive-section partners-section">
          <p className="health-intro">
            Lugares seguros que aceitam Bitcoin e Lightning — cuidado
            privado, sem rastreio de cartão.
          </p>

          {error && <div className="error-banner show">{error}</div>}

          {!error && !places && (
            <p className="history-empty">carregando lugares…</p>
          )}

          {places && (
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
                discreto · privado · você controla seus dados
              </p>
            </>
          )}
        </section>
      </main>
    </>
  );
}
