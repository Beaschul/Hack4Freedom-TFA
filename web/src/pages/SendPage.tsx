import PageHeader from "../components/PageHeader";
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
    <main className="card">
      <PageHeader title="Send" onBack={onBack} />
      <ReceiveInvoice onPaid={onPaid} initialAddress={initialAddress} />
    </main>
  );
}
