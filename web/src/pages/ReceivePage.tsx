import PageHeader from "../components/PageHeader";
import ReceivePayment from "../components/ReceivePayment";

export default function ReceivePage({ onBack, onPaid }: { onBack: () => void; onPaid: () => void }) {
  return (
    <main className="card">
      <PageHeader title="Receive" onBack={onBack} />
      <ReceivePayment onPaid={onPaid} />
    </main>
  );
}
