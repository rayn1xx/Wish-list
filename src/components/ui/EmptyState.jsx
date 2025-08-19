export default function EmptyState({
  title = "Пусто",
  subtitle = "Добавьте что-нибудь",
  action = null,
}) {
  return (
    <section className="card" role="status" aria-live="polite" style={{ textAlign: "center" }}>
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      <p style={{ opacity: 0.7, marginTop: ".25rem" }}>{subtitle}</p>
      {action && <div style={{ marginTop: "1rem" }}>{action}</div>}
    </section>
  );
}
