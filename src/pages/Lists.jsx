import Layout from "../app/Layout";
import Section from "../components/ui/Section";
import ListCard from "../components/cards/ListCard";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import NewListForm from "../components/forms/NewListForm";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../app/AuthProvider";
import * as api from "../lib/api.firebase";

export default function Lists() {
  const { user, isAuthed, loading } = useAuth();
  const uid = user?.uid || null;

  const [lists, setLists] = useState(null);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("all"); // all | public | private

  const load = async () => {
    if (!uid) return;
    try {
      setErr("");
      const rows = await api.getMyLists(uid);
      setLists(rows);
    } catch (e) {
      setErr(e?.message || "Ошибка загрузки");
      setLists([]);
    }
  };

  useEffect(() => {
    if (!loading && uid) load();
  }, [loading, uid]);

  const filtered = useMemo(() => {
    if (!Array.isArray(lists)) return [];
    if (filter === "all") return lists;
    return lists.filter((l) => (filter === "public" ? l.visibility === "public" : l.visibility !== "public"));
  }, [lists, filter]);

  const controls = (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <select
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        aria-label="Фильтр видимости"
        style={{
          padding: "8px 10px",
          borderRadius: 12,
          border: "1px solid rgba(0,0,0,.12)",
          background: "var(--color-bg)",
        }}
      >
        <option value="all">Все</option>
        <option value="public">Публичные</option>
        <option value="private">Приватные</option>
      </select>
      {isAuthed && (
        <button className="button" onClick={() => setOpen(true)}>
          + Новый список
        </button>
      )}
    </div>
  );

  return (
    <Layout>
      <Section title="Мои списки" right={controls}>
        {loading ? (
          <EmptyState title="Загрузка…" subtitle="Секунду" />
        ) : !isAuthed ? (
          <EmptyState title="Требуется вход" subtitle="Авторизуйтесь, чтобы видеть свои списки" />
        ) : !lists ? (
          <EmptyState title="Загрузка…" subtitle="Секунду" />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="Нет списков по фильтру"
            subtitle={
              filter === "all"
                ? "Создайте первый вишлист"
                : "Поменяйте фильтр или создайте список с нужной видимостью"
            }
            action={isAuthed && <button className="button" onClick={() => setOpen(true)}>Создать</button>}
          />
        ) : (
          <>
            {err && <div style={{ color: "crimson", marginBottom: 12 }}>{err}</div>}
            <div className="grid">
              {filtered.map((l) => (
                <ListCard
                  key={l.id}
                  id={l.id}
                  title={l.title}
                  itemsCount={l.itemsCount ?? (l.items?.length || 0)}
                  tags={l.tags || []}
                  visibility={l.visibility || "private"}
                />
              ))}
            </div>
          </>
        )}
      </Section>

      {isAuthed && (
        <Modal open={open} onClose={() => setOpen(false)} title="Новый список">
          <NewListForm
            onSubmit={async (payload) => {
              try {
                await api.createList(uid, payload);
                setOpen(false);
                await load();
              } catch (e) {
                alert(e?.message || "Не удалось создать список");
              }
            }}
          />
        </Modal>
      )}
    </Layout>
  );
}
