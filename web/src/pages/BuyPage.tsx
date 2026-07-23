import PageHeader from "../components/PageHeader";
import ComingSoon from "../components/ComingSoon";

export default function BuyPage({ onBack }: { onBack: () => void }) {
  return (
    <main className="card">
      <PageHeader title="Buy" onBack={onBack} />
      <ComingSoon title="Buy" icon="₿" />
    </main>
  );
}
