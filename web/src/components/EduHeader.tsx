export default function EduHeader({
  title,
  icon,
  onBack,
}: {
  title: string;
  icon: string;
  onBack: () => void;
}) {
  return (
    <div className="edu-header">
      <button className="edu-back-btn" type="button" onClick={onBack}>
        ← voltar
      </button>
      <h1 className="edu-page-title">
        <span className="edu-page-icon">{icon}</span>
        {title}
      </h1>
    </div>
  );
}
