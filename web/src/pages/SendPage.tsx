import Title from "../components/Title";
import BackButton from "../components/BackButton";
import ReceiveInvoice from "../components/ReceiveInvoice";

export default function SendPage({
  onBack,
  onPaid,
  initialAddress,
}: {
  onBack: () => void;
  onPaid: () => void;
  initialAddress?: string;
}) {
  return (
    <>
      <div className="wallet-radial-bg" />
      <div className="wallet-radial-bg-mask" />
      <Title>Enviar</Title>
      <main className="card card-with-title wallet-page-card">
        <BackButton onBack={onBack} />
        <ReceiveInvoice onPaid={onPaid} initialAddress={initialAddress} />
      </main>
    </>
  );
}
