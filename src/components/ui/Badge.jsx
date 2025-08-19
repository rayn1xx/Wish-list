export default function Badge({ children }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: ".15rem .5rem",
        borderRadius: "999px",
        background: "rgba(0,0,0,.08)",
        color: "inherit",
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {children}
    </span>
  );
}
