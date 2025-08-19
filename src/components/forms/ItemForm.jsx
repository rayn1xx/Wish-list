import { useEffect, useState } from "react";

export default function ItemForm({ initial = null, onSubmit }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [price, setPrice] = useState("");

  useEffect(() => {
    if (initial) {
      setTitle(initial.title || "");
      setUrl(initial.url || "");
      setPrice(initial.price ?? "");
    }
  }, [initial]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ title, url, price: price === "" ? null : price });
      }}
    >
      <label>
        Название
        <br />
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Наушники"
        />
      </label>
      <br />
      <br />
      <label>
        Ссылка
        <br />
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
      </label>
      <br />
      <br />
      <label>
        Цена (₽)
        <br />
        <input
          type="number"
          min="0"
          step="1"
          value={price ?? ""}
          onChange={(e) => setPrice(e.target.value)}
        />
      </label>
      <br />
      <button className="button" type="submit" style={{ marginTop: "1rem" }}>
        {initial ? "Сохранить" : "Добавить"}
      </button>
    </form>
  );
}
