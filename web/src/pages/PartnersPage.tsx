import { useCallback, useEffect, useState } from "react";
import Title from "../components/Title";
import BackButton from "../components/BackButton";

const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

interface Partner {
  id: string;
  name: string;
  category: string;
  description: string;
  discount: string;
  icon: string;
  color: string;
  link: string;
}

export default function PartnersPage({ onBack }: { onBack: () => void }) {
  const [partners, setPartners] = useState<Partner[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "Skins" | "Games">("all");

  const fetchPartners = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/partners`);
      if (!res.ok) throw new Error(`failed (${res.status})`);
      const data = (await res.json()) as { partners: Partner[] };
      setPartners(data.partners ?? []);
      setError(null);
    } catch (err) {
      setError(String(err instanceof Error ? err.message : err));
    }
  }, []);

  useEffect(() => {
    fetchPartners();
  }, [fetchPartners]);

  const filtered = partners?.filter(
    (p) => filter === "all" || p.category === filter,
  );

  return (
    <>
      <div className="wallet-radial-bg" />
      <div className="wallet-radial-bg-mask" />
      <Title>Partners</Title>

      <main className="card card-with-title wallet-page-card">

        <section className="receive-section partners-section">
          {error && <div className="error-banner show">{error}</div>}

          {!error && !partners && (
            <p className="history-empty">loading partners…</p>
          )}

          {partners && (
            <>
              <div className="partner-filters">
                {(["all", "Skins", "Games"] as const).map((f) => (
                  <button
                    key={f}
                    className={`partner-filter ${filter === f ? "active" : ""}`}
                    type="button"
                    onClick={() => setFilter(f)}
                  >
                    {f}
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
            </>
          )}
        </section>
      </main>
    </>
  );
}
