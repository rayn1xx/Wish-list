import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "../app/Layout";
import Section from "../components/ui/Section";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import NewItemForm from "../components/forms/NewItemForm";
import ItemCard from "../components/cards/ItemCard";
import * as api from "../lib/api.firebase";
import { useAuth } from "../app/AuthProvider";

export default function ListDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const uid = user?.uid;

  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [openItem, setOpenItem] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setErr("");
      const data = await api.getList(id);
      setList(data);
    } catch (e) {
      setErr(e?.message || "Ошибка");
      setList(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) {
    return (
      <Layout>
        <EmptyState title="Загрузка списка…" subtitle="Секундочку" />
      </Layout>
    );
  }

  if (err) {
    const denied = /permission|insufficient/i.test(err);
    return (
      <Layout>
        <EmptyState
          title={denied ? "Нет доступа" : "Ошибка загрузки"}
          subtitle={denied ? "Список приватный." : err}
          action={
            <Link className="button" to="/lists">
              К моим спискам
            </Link>
          }
        />
      </Layout>
    );
  }

  if (!list) {
    return (
      <Layout>
        <EmptyState
          title="Список не найден"
          subtitle="Проверьте ссылку."
          action={
            <Link className="button" to="/lists">
              К моим спискам
            </Link>
          }
        />
      </Layout>
    );
  }

  const isOwner = uid && list.ownerId === uid;

  return (
    <Layout>
      <Section
        title={list.title || "Без названия"}
        right={
          <div style={{ display: "flex", gap: 8 }}>
            {isOwner && (
              <button className="button" onClick={() => setOpenItem(true)}>
                + Добавить желание
              </button>
            )}
            <Link className="button" to="/lists">
              Назад
            </Link>
          </div>
        }
      >
        {!!list.tags?.length && (
          <div style={{ marginBottom: 16, opacity: 0.8 }}>
            {list.tags.map((t, i) => (
              <span key={i} style={{ marginRight: 8 }}>
                #{String(t)}
              </span>
            ))}
          </div>
        )}

        {Array.isArray(list.items) && list.items.length > 0 ? (
          <div className="grid">
            {list.items.map((it) => (
              <ItemCard key={it.id} title={it.title} url={it.url} price={it.price} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="В этом списке пока пусто"
            subtitle={isOwner ? "Добавьте первый пункт" : "У владельца пока нет желаний"}
          />
        )}
      </Section>

      {isOwner && (
        <Modal open={openItem} onClose={() => setOpenItem(false)} title="Новое желание">
          <NewItemForm
            onCancel={() => setOpenItem(false)}
            onSubmit={async ({ title, url, price }) => {
              try {
                await api.addItem(list.id, { title, url, price });
                setOpenItem(false);
                await load();
              } catch (e) {
                alert(e?.message || "Не удалось добавить");
              }
            }}
          />
        </Modal>
      )}
    </Layout>
  );
}
