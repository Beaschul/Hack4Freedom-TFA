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
      <Title>Send</Title>
      <main className="card card-with-title">
        <BackButton onBack={onBack} />
        <ReceiveInvoice onPaid={onPaid} initialAddress={initialAddress} />
      </main>
    </>
  );
}
