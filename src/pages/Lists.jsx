import Layout from "../app/Layout";
import Section from "../components/ui/Section";
import ListCard from "../components/cards/ListCard";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import NewListForm from "../components/forms/NewListForm";
import { useEffect, useState } from "react";
import { useAuth } from "../app/AuthProvider";
import * as api from "../lib/api.firebase";

export default function Lists() {
  const { user, isAuthed, loading } = useAuth();
  const uid = user?.uid || null;

  const [lists, setLists] = useState(null);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (loading || !uid) return;
    setErr("");
    let mounted = true;
    api
      .getMyLists(uid)
      .then((rows) => mounted && setLists(rows))
      .catch((e) => {
        setErr(e?.message || "Ошибка загрузки");
        setLists([]);
      });
    return () => {
      mounted = false;
    };
  }, [loading, uid]);

  return (
    <Layout>
      <Section
        title="Мои списки"
        right={
          isAuthed && (
            <button className="button" onClick={() => setOpen(true)}>
              + Новый список
            </button>
          )
        }
      >
        {loading ? (
          <EmptyState title="Загрузка…" subtitle="Секунду" />
        ) : !isAuthed ? (
          <EmptyState title="Требуется вход" subtitle="Авторизуйтесь, чтобы видеть свои списки" />
        ) : !lists ? (
          <EmptyState title="Загрузка…" subtitle="Секунду" />
        ) : lists.length === 0 ? (
          <EmptyState
            title="У вас нет списков"
            subtitle="Нажмите «Новый список», чтобы начать"
            action={
              <button className="button" onClick={() => setOpen(true)}>
                Создать
              </button>
            }
          />
        ) : (
          <>
            {err && <div style={{ color: "crimson", marginBottom: 12 }}>{err}</div>}
            <div className="grid">
              {lists.map((l) => (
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
            onSubmit={async ({ title, tags = [], visibility = "private" }) => {
              setErr("");
              try {
                await api.createList(uid, { title, tags, visibility });
                setOpen(false);
                const rows = await api.getMyLists(uid);
                setLists(rows);
              } catch (e) {
                setErr(e?.message || "Не удалось создать список");
              }
            }}
          />
        </Modal>
      )}
    </Layout>
  );
}
