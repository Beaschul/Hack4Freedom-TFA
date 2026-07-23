import { useTheme } from "../hooks/useTheme";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={toggleTheme}
      title={theme === "light" ? "switch to dark mode" : "switch to light mode"}
      aria-label="toggle theme"
    >
      {theme === "light" ? "🌙" : "☀️"}
    </button>
  );
}
