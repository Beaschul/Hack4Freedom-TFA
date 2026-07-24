import Title from "../components/Title";
import BackButton from "../components/BackButton";
import ReceivePayment from "../components/ReceivePayment";

export default function ReceivePage({ onBack, onPaid }: { onBack: () => void; onPaid: () => void }) {
  return (
    <>
      <div className="wallet-radial-bg" />
      <div className="wallet-radial-bg-mask" />
      <Title>Receber</Title>
      <main className="card card-with-title wallet-page-card">
        <BackButton onBack={onBack} />
        <ReceivePayment onPaid={onPaid} />
      </main>
    </>
  );
}
