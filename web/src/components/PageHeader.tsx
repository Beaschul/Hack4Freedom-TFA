export default function PageHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="page-header">
      <button className="back-btn" type="button" onClick={onBack}>
        ← back
      </button>
      <h1 className="page-title">{title}</h1>
    </div>
  );
}
