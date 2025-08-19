export default function ItemCard({ title, url, price }) {
  return (
    <div className="card" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8 }}>
      <strong style={{ fontSize: 16 }}>{title}</strong>
      {url && (
        <a href={url} target="_blank" rel="noreferrer" style={{ color: "#4c8bf5" }}>
          ссылка
        </a>
      )}
      <div style={{ opacity: 0.8 }}>
        {price ? `${price} ₽` : "Цена не указана"}
      </div>
    </div>
  );
}
