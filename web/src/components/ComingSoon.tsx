export default function ComingSoon({ title, icon }: { title: string; icon: string }) {
  return (
    <section className="receive-section">
      <div className="coming-soon">
        <span className="coming-soon-icon">{icon}</span>
        <h2 className="coming-soon-title">{title}</h2>
        <p className="coming-soon-text">coming soon 💫</p>
      </div>
    </section>
  );
}
