import { WalletProvider, useWallet } from "./hooks/useWallet";
import ThemeToggle from "./components/ThemeToggle";
import SetupScreen from "./pages/SetupScreen";
import WalletApp from "./pages/WalletApp";
import "./styles.css";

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
