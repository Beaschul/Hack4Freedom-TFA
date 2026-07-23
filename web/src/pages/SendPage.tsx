import PageHeader from "../components/PageHeader";
import ReceiveInvoice from "../components/ReceiveInvoice";

export default function SendPage({ onBack, onPaid }: { onBack: () => void; onPaid: () => void }) {
  return (
    <main className="card">
      <PageHeader title="Send" onBack={onBack} />
      <ReceiveInvoice onPaid={onPaid} />
    </main>
  );
}
