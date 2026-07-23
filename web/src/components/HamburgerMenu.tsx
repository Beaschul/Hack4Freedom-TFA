import { useEffect, useState } from "react";
import { useTheme } from "../hooks/useTheme";
import { useWallet } from "../hooks/useWallet";

export type MenuItem =
  | "home"
  | "partners"
  | "invest"
  | "buy"
  | "tamagoxi"
  | "education"
  | "health";

const MENU_ITEMS: { key: MenuItem; label: string; icon: string }[] = [
  { key: "home", label: "Home", icon: "🏠" },
  { key: "partners", label: "Partners", icon: "🤝" },
  { key: "invest", label: "Invest", icon: "📈" },
  { key: "buy", label: "Buy", icon: "₿" },
  { key: "tamagoxi", label: "Tamagoxi", icon: "👾" },
  { key: "education", label: "Education", icon: "📚" },
  { key: "health", label: "Health", icon: "❤️" },
];

export default function HamburgerMenu({
  current,
  onNavigate,
}: {
  current: MenuItem;
  onNavigate: (item: MenuItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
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
                className="menu-item menu-round"
                type="button"
                onClick={toggleTheme}
                aria-label="toggle theme"
              >
                <span className="menu-icon">{theme === "light" ? "🌙" : "☀️"}</span>
              </button>

              <button
                className="menu-item menu-logout"
                type="button"
                onClick={() => {
                  setOpen(false);
                  disconnect();
                }}
              >
                <span className="menu-icon">🔒</span>
                <span className="menu-label">Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
