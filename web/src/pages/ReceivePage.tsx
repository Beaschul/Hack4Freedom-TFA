import PageHeader from "../components/PageHeader";
import ComingSoon from "../components/ComingSoon";

export default function ReceivePage({ onBack }: { onBack: () => void }) {
  return (
    <main className="card">
      <PageHeader title="Receive" onBack={onBack} />
      <ComingSoon title="Receive" icon="↓" />
    </main>
  );
}
