import { useEffect, useState } from "react";
import { useWallet } from "../hooks/useWallet";

export type MenuItem =
  | "home"
  | "partners"
  | "invest"
  | "tamagoxi"
  | "education"
  | "health"
  | "seguro";

const MENU_ITEMS: { key: MenuItem; label: string; icon: string }[] = [
  { key: "home", label: "Início", icon: "🏠" },
  { key: "partners", label: "Parceiros", icon: "🤝" },
  { key: "invest", label: "Investir", icon: "📈" },
  { key: "tamagoxi", label: "Tamagoxi", icon: "👾" },
  { key: "education", label: "Educação", icon: "📚" },
  { key: "health", label: "Saúde", icon: "❤️" },
  { key: "seguro", label: "Seguro", icon: "🛡️" },
];

export default function HamburgerMenu({
  current,
  onNavigate,
}: {
  current: MenuItem;
  onNavigate: (item: MenuItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const { disconnect } = useWallet();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        className="hamburger-btn"
        type="button"
        onClick={() => setOpen(true)}
        aria-label="open menu"
      >
        <span className="hamburger-icon">
          <span />
          <span />
          <span />
        </span>
      </button>

      {open && (
        <div className="menu-overlay" onClick={() => setOpen(false)}>
          <div className="menu-panel" onClick={(e) => e.stopPropagation()}>
            <button
              className="menu-close"
              type="button"
              onClick={() => setOpen(false)}
              aria-label="close menu"
            >
              ✕
            </button>
            <nav className="menu-nav">
              {MENU_ITEMS.map((item) => (
                <button
                  key={item.key}
                  className={`menu-item ${current === item.key ? "active" : ""}`}
                  type="button"
                  onClick={() => {
                    onNavigate(item.key);
                    setOpen(false);
                  }}
                >
                  <span className="menu-icon">{item.icon}</span>
                  <span className="menu-label">{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="menu-bottom">
              <button
                className="menu-item menu-logout"
                type="button"
                onClick={() => {
                  setOpen(false);
                  disconnect();
                }}
              >
                <span className="menu-icon">🔒</span>
                <span className="menu-label">Sair</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
