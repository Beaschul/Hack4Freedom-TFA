import { useEffect, useState, type ReactNode } from "react";

export default function Title({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={`app-title-bar ${scrolled ? "is-scrolled" : ""}`}>
      <h1 className="app-title">{children}</h1>
    </div>
  );
}
