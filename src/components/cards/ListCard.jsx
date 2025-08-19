import { Link } from "react-router-dom";
import Badge from "../ui/Badge";

const VisBadge = ({ v }) => {
  const isPublic = v === "public";
  const bg = isPublic
    ? "linear-gradient(0deg,#ffe066,#ffd32a)"
    : "linear-gradient(0deg,#e9ecef,#dee2e6)";
  const color = isPublic ? "#111" : "#333";
  return (
    <span
      style={{
        display: "inline-block",
        padding: "4px 8px",
        borderRadius: 10,
        fontSize: 12,
        fontWeight: 700,
        background: bg,
        color,
        boxShadow: "0 2px 6px rgba(0,0,0,.08)",
        whiteSpace: "nowrap",
      }}
    >
      {isPublic ? "Публичный" : "Приватный"}
    </span>
  );
};

export default function ListCard({ id, title, itemsCount = 0, tags = [], visibility = "private" }) {
  return (
    <Link
      to={`/list/${id}`}
      className="card"
      aria-label={`Список ${title}`}
      style={{ display: "grid", gap: 10, padding: 16, textDecoration: "none" }}
    >
      <div
        style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "space-between" }}
      >
        <strong style={{ fontSize: 16, lineHeight: 1.2, flex: "1 1 auto" }}>{title}</strong>
        <VisBadge v={visibility} />
      </div>

      <div style={{ opacity: 0.75, fontSize: 13 }}>элементов: {itemsCount}</div>

      {Array.isArray(tags) && tags.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {tags.slice(0, 5).map((t) => (
            <Badge key={String(t)}>{t}</Badge>
          ))}
        </div>
      )}
    </Link>
  );
}
