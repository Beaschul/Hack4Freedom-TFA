import { WalletProvider, useWallet } from "./wallet";
import SetupScreen from "./SetupScreen";
import WalletApp from "./WalletApp";
import "./styles.css";

function AppInner() {
  const { status } = useWallet();
  return status === "connected" ? <WalletApp /> : <SetupScreen />;
}

export default function App() {
  return (
    <WalletProvider>
      <AppInner />
    </WalletProvider>
  );
}
