export default function Section({ title, right, children }) {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div className="section-title">{title}</div>
          {right}
        </div>
        {children}
      </div>
    </section>
  );
}
