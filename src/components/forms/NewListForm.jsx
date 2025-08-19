import { useState } from "react";

export default function NewListForm({ onSubmit }) {
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [visibility, setVisibility] = useState("private");

  const submit = (e) => {
    e.preventDefault();
    const payload = {
      title: title.trim(),
      tags: tags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      visibility,
    };
    onSubmit(payload);
    setTitle("");
    setTags("");
    setVisibility("private");
  };

  return (
    <form onSubmit={submit} style={{ display: "grid", gap: 12, minWidth: 320 }}>
      <label>
        <div>Название</div>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          placeholder="Например: ДР 2025"
        />
      </label>

      <label>
        <div>Теги (через запятую)</div>
        <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="tech, travel" />
      </label>

      <label>
        <div>Доступ</div>
        <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
          <option value="private">Приватный (виден только вам)</option>
          <option value="public">Публичный (виден всем)</option>
        </select>
      </label>

      <div style={{ textAlign: "right" }}>
        <button className="button" type="submit">
          Создать
        </button>
      </div>
    </form>
  );
}
