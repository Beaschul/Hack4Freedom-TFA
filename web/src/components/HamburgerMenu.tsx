import { useEffect, useState } from "react";
import { useWallet } from "../hooks/useWallet";
import marketIcon from "../assets/menu-partners.png";
import tarotIcon from "../assets/menu-invest.png";
import creditCardIcon from "../assets/menu-seguro.png";
import bookIcon from "../assets/menu-education.png";
import tamagoxiIcon from "../assets/tamagoxi-sleeping.png";
import teaIcon from "../assets/menu-health.png";
import catIcon from "../assets/menu-home.png";

export type MenuItem =
  | "home"
  | "partners"
  | "invest"
  | "tamagoxi"
  | "education"
  | "health"
  | "seguro";

type MenuItemConfig = {
  key: MenuItem;
  label: string;
  iconSide: "start" | "end";
  iconSrc: string;
  iconClassName?: string;
};

const MENU_ITEMS: MenuItemConfig[] = [
  { key: "partners", label: "Parceiros", iconSide: "end", iconSrc: marketIcon },
  { key: "invest", label: "Investimento", iconSide: "start", iconSrc: tarotIcon },
  { key: "seguro", label: "Seguros", iconSide: "end", iconSrc: creditCardIcon },
  {
    key: "tamagoxi",
    label: "Tamagoxi",
    iconSide: "start",
    iconSrc: tamagoxiIcon,
    iconClassName: "menu-card-icon-tamagoxi",
  },
  { key: "education", label: "Educação", iconSide: "end", iconSrc: bookIcon },
  { key: "health", label: "Saúde", iconSide: "start", iconSrc: teaIcon },
  { key: "home", label: "Início", iconSide: "end", iconSrc: catIcon },
];

function MenuIconSlot({ src, className }: { src: string; className?: string }) {
  return <img className={`menu-card-icon-img ${className ?? ""}`} src={src} alt="" />;
}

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
          <div className="wallet-radial-bg-mask" />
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
                  className={
                    `menu-item ${current === item.key ? "active" : ""} ${item.iconSide === "start" ? "start" : "end"}`
                  }
                  type="button"
                  onClick={() => {
                    onNavigate(item.key);
                    setOpen(false);
                  }}
                >
                  <span className="menu-card-slot">
                    {item.iconSide === "start" && (
                      <MenuIconSlot src={item.iconSrc} className={item.iconClassName} />
                    )}
                  </span>
                  <span className="menu-label">{item.label}</span>
                  <span className="menu-card-slot">
                    {item.iconSide === "end" && (
                      <MenuIconSlot src={item.iconSrc} className={item.iconClassName} />
                    )}
                  </span>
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
                <span className="menu-label">Sair</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
