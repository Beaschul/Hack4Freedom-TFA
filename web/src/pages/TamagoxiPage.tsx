import { useState } from "react";
import Title from "../components/Title";
import Quiz from "../components/Quiz";
import { useTamagoxi } from "../hooks/useTamagoxi";
import standingPet from "../assets/tamagoxi-standing.png";
import walkingPet from "../assets/tamagoxi-walking.png";
import sleepingPet from "../assets/tamagoxi-sleeping.png";

export default function TamagoxiPage(_props: { onBack: () => void }) {
  const { pet, stageName, xpNeeded, xpPct, justGained, gainXp } = useTamagoxi();
  const [tab, setTab] = useState<"pet" | "quiz" | "partners">("pet");

  const moodEmoji =
    pet.mood === "sleeping" ? "💤" : pet.mood === "happy" ? "✨" : "😐";
  const petImage =
    pet.mood === "sleeping"
      ? sleepingPet
      : pet.mood === "happy"
        ? walkingPet
        : standingPet;

  return (
    <>
      <div className="wallet-radial-bg" />
      <div className="wallet-radial-bg-mask" />
      <Title>Tamagoxi</Title>

      <main className="card card-with-title wallet-page-card">
        <section className="receive-section tamagoxi-section">
          <div className="pet-display">
            <img
              className={`pet-sprite ${pet.mood}`}
              src={petImage}
              alt={`${pet.name}, seu tamagoxi ${stageName}`}
            />
            <span className="pet-mood-emoji">{moodEmoji}</span>
            {justGained !== null && (
              <span className="xp-popup">+{justGained} XP</span>
            )}
          </div>

          <div className="pet-info">
            <span className="pet-name">{pet.name}</span>
            <span className="pet-stage">{stageName} · nível {pet.level}</span>
          </div>

          <div className="xp-bar-wrap">
            <div className="xp-bar" style={{ width: `${xpPct}%` }} />
            <span className="xp-text">{pet.xp} / {xpNeeded} XP</span>
          </div>

          <div className="pet-actions">
            <button
              className={`partner-filter ${tab === "pet" ? "active" : ""}`}
              type="button"
              onClick={() => setTab("pet")}
            >
              🏠 status
            </button>
            <button
              className={`partner-filter ${tab === "quiz" ? "active" : ""}`}
              type="button"
              onClick={() => setTab("quiz")}
            >
              🎮 quiz
            </button>
            <button
              className={`partner-filter ${tab === "partners" ? "active" : ""}`}
              type="button"
              onClick={() => setTab("partners")}
            >
              🤝 parceiros
            </button>
          </div>

          {tab === "pet" && (
            <div className="pet-status">
              <div className="pet-stat">
                <span className="stat-label">Nível</span>
                <span className="stat-value">{pet.level}</span>
              </div>
              <div className="pet-stat">
                <span className="stat-label">XP Total</span>
                <span className="stat-value">{pet.xp}</span>
              </div>
              <div className="pet-stat">
                <span className="stat-label">Humor</span>
                <span className="stat-value">
                  {pet.mood === "happy" ? "feliz" : pet.mood === "sleeping" ? "dormindo" : "neutro"}
                </span>
              </div>
              <div className="pet-stat">
                <span className="stat-label">Estágio</span>
                <span className="stat-value">{stageName}</span>
              </div>
              <p className="pet-tip">
                💡 Seu pet ganha XP quando você envia/recebe pagamentos, joga o quiz,
                ou usa parceiros! Cuide dele para evoluir.
              </p>
            </div>
          )}

          {tab === "quiz" && (
            <div className="quiz-wrap">
              <p className="quiz-intro">
                Teste seus conhecimentos sobre Bitcoin e ganhe XP! Cada acerto vale 10 XP. ⚡
              </p>
              <Quiz onCorrect={() => gainXp(10)} />
            </div>
          )}

          {tab === "partners" && (
            <div className="pet-partners">
              <p className="quiz-intro">
                Visite nossos parceiros e ganhe XP! Cada visita vale 3 XP.
              </p>
              <div className="partner-visit-list">
                {[
                  { name: "Pixel Armor", icon: "⚔️", color: "#611741" },
                  { name: "Neon Games", icon: "🎮", color: "#9052f9" },
                  { name: "Skin Vault", icon: "🔫", color: "#3D1B4C" },
                  { name: "Retro Quest", icon: "👾", color: "#c154b2" },
                ].map((p) => (
                  <button
                    key={p.name}
                    className="partner-visit-btn"
                    type="button"
                    onClick={() => gainXp(3)}
                  >
                    <span
                      className="partner-icon"
                      style={{ background: `linear-gradient(135deg, ${p.color}, ${p.color}99)` }}
                    >
                      {p.icon}
                    </span>
                    <span className="partner-name">{p.name}</span>
                    <span className="visit-xp">+3 XP</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
