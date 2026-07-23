import Title from "../components/Title";
import BackButton from "../components/BackButton";
import ReceivePayment from "../components/ReceivePayment";

export default function ReceivePage({ onBack, onPaid }: { onBack: () => void; onPaid: () => void }) {
  return (
    <>
      <Title>Receive</Title>
      <main className="card card-with-title">
        <BackButton onBack={onBack} />
        <ReceivePayment onPaid={onPaid} />
      </main>
    </>
  );
}
