export default function Footer() {
  return (
    <footer
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "1rem",
        marginTop: "2rem",
        borderTop: "1px solid rgba(0,0,0,.06)",
      }}
      role="contentinfo"
    >
      <span>© {new Date().getFullYear()} T Wish</span>
      <nav style={{ display: "flex", gap: "1rem" }}>
        <a href="#">Условия</a>
        <a href="#">Приватность</a>
        <a href="#">Помощь</a>
      </nav>
    </footer>
  );
}
