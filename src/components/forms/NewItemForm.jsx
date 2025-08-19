import { useState } from "react";

export default function NewItemForm({ onSubmit, onCancel }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [price, setPrice] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!title) return;
    onSubmit({ title, url, price });
    setTitle("");
    setUrl("");
    setPrice("");
  };

  return (
    <form onSubmit={submit} className="form">
      <h2>Новое желание</h2>

      <label>
        Название
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </label>

      <label>
        Ссылка
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
      </label>

      <label>
        Цена
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
      </label>

      <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
        <button type="button" className="button" onClick={onCancel}>
          Отмена
        </button>
        <button type="submit" className="button primary">
          Добавить
        </button>
      </div>
    </form>
  );
}
