export default function BackButton({ onBack }: { onBack: () => void }) {
  return (
    <div className="page-header">
      <button className="back-btn" type="button" onClick={onBack}>
        ← voltar
      </button>
    </div>
  );
}
