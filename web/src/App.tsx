import { WalletProvider, useWallet } from "./wallet";
import { useTheme } from "./useTheme";
import SetupScreen from "./SetupScreen";
import WalletApp from "./WalletApp";
import "./styles.css";

function ThemeToggle() {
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

function AppInner() {
  const { status } = useWallet();
  return (
    <>
      <ThemeToggle />
      {status === "connected" ? <WalletApp /> : <SetupScreen />}
    </>
  );
}

export default function App() {
  return (
    <WalletProvider>
      <AppInner />
    </WalletProvider>
  );
}
