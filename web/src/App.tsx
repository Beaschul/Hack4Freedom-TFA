import { useState } from "react";
import { WalletProvider, useWallet } from "./hooks/useWallet";
import HamburgerMenu, { type MenuItem } from "./components/HamburgerMenu";
import ComingSoon from "./components/ComingSoon";
import Title from "./components/Title";
import BackButton from "./components/BackButton";
import SetupScreen from "./pages/SetupScreen";
import WalletApp from "./pages/WalletApp";
import PartnersPage from "./pages/PartnersPage";
import InvestPage from "./pages/InvestPage";
import TamagoxiPage from "./pages/TamagoxiPage";
import EducationPage from "./pages/EducationPage";
import HealthPage from "./pages/HealthPage";
import SeguroPage from "./pages/SeguroPage";
import "./styles.css";

function AppInner() {
  const { status } = useWallet();
  const [menu, setMenu] = useState<MenuItem>("home");

  if (status !== "connected") return <SetupScreen />;

  if (menu === "home") {
    return (
      <>
        <HamburgerMenu current={menu} onNavigate={setMenu} />
        <WalletApp onNavigate={setMenu} />
      </>
    );
  }

  if (menu === "partners") {
    return (
      <>
        <HamburgerMenu current={menu} onNavigate={setMenu} />
        <PartnersPage onBack={() => setMenu("home")} />
      </>
    );
  }

  if (menu === "invest") {
    return (
      <>
        <HamburgerMenu current={menu} onNavigate={setMenu} />
        <InvestPage onBack={() => setMenu("home")} />
      </>
    );
  }

  if (menu === "tamagoxi") {
    return (
      <>
        <HamburgerMenu current={menu} onNavigate={setMenu} />
        <TamagoxiPage onBack={() => setMenu("home")} />
      </>
    );
  }

  if (menu === "education") {
    return (
      <>
        <HamburgerMenu current={menu} onNavigate={setMenu} />
        <EducationPage />
      </>
    );
  }

  if (menu === "health") {
    return (
      <>
        <HamburgerMenu current={menu} onNavigate={setMenu} />
        <HealthPage onBack={() => setMenu("home")} />
      </>
    );
  }

  if (menu === "seguro") {
    return (
      <>
        <HamburgerMenu current={menu} onNavigate={setMenu} />
        <SeguroPage onBack={() => setMenu("home")} />
      </>
    );
  }

  const item = (
    {
      home: "Início",
      partners: "Parceiros",
      invest: "Investir",
      tamagoxi: "Tamagoxi",
      education: "Educação",
    } as const
  )[menu];
  const icon = (
    {
      home: "🏠",
      partners: "🤝",
      invest: "📈",
      tamagoxi: "👾",
      education: "📚",
    } as const
  )[menu];

  return (
    <>
      <HamburgerMenu current={menu} onNavigate={setMenu} />
      <Title>{item}</Title>
      <main className="card card-with-title">
        <BackButton onBack={() => setMenu("home")} />
        <ComingSoon title={item} icon={icon} />
      </main>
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
