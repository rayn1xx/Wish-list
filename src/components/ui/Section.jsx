export default function Section({ title, right = null, children }) {
  return (
    <section style={{ margin: "1rem 0" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: ".5rem",
        }}
      >
        <h2 style={{ margin: 0 }}>{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}
