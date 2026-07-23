export default function PageHeader({
  title,
}: {
  title: string;
  onBack: () => void;
}) {
  return (
    <div className="page-header">
      <h1 className="page-title">{title}</h1>
    </div>
  );
}
