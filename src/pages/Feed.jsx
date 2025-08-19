import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../app/Layout";
import Section from "../components/ui/Section";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import Badge from "../components/ui/Badge";
import * as api from "../lib/api.firebase";

function FeedCard({ list, onOpen }) {
  const { id, title, tags = [], owner, itemsCount = 0 } = list;
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <strong style={{ fontSize: 18 }}>{title}</strong>
        <Badge className="public">Публичный</Badge>
      </div>

      <div style={{ marginTop: 6, opacity: 0.8, fontSize: 14 }}>
        Автор: {owner?.displayName || owner?.email || "Пользователь"}
      </div>

      {tags?.length > 0 && (
        <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
          {tags.slice(0, 4).map((t) => (
            <Badge key={t}>{t}</Badge>
          ))}
        </div>
      )}

      <div style={{ marginTop: 12, opacity: 0.8, fontSize: 13 }}>Элементов: {itemsCount}</div>

      <div className="row" style={{ marginTop: 14, justifyContent: "flex-end" }}>
        <button className="button" onClick={() => onOpen(list)} aria-label="Быстрый просмотр">
          Открыть
        </button>
      </div>
    </div>
  );
}

function ItemTile({ item }) {
  return (
    <div className="card" style={{ padding: 16 }}>
      <div className="wish-tile">
        <div className="wish-title">{item.title}</div>
        <div className="wish-meta">
          {item.price ? `≈ ${item.price} ₽` : "—"}
          {item.url ? (
            <>
              {" · "}
              <a href={item.url} target="_blank" rel="noreferrer">
                ссылка
              </a>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function Feed() {
  const navigate = useNavigate();
  const [lists, setLists] = useState(null);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState({ open: false, list: null, items: null });
  const grid = "grid";

  useEffect(() => {
    const unsub = api.watchPublicFeed(
      async (rows) => {
        // Обогащаем авторами (профилями) и считаем элементы, если в документе их нет
        const withOwners = await Promise.all(
          rows.map(async (l) => {
            const owner = await api.getProfileSafe(l.ownerId);
            return { ...l, owner };
          })
        );
        setLists(withOwners);
      },
      (e) => {
        console.error(e);
        setError("Не удалось загрузить ленту");
        setLists([]);
      },
      { pageSize: 30 }
    );
    return () => unsub && unsub();
  }, []);

  const openPreview = (list) => {
    setPreview({ open: true, list, items: null });
    const stop = api.watchItems(
      list.id,
      (rows) => setPreview((p) => ({ ...p, items: rows })),
      (e) => {
        console.error(e);
        setPreview((p) => ({ ...p, items: [] }));
      },
      { pageSize: 60 }
    );
    // сохраняем «отписку» на экземпляр
    setPreview((p) => ({ ...p, _unsub: stop }));
  };

  const closePreview = () => {
    if (preview._unsub) preview._unsub();
    setPreview({ open: false, list: null, items: null, _unsub: null });
  };

  const headRight = useMemo(
    () => (
      <button
        className="button"
        onClick={() => navigate("/search")}
        aria-label="Перейти к поиску пользователей"
      >
        Поиск людей
      </button>
    ),
    [navigate]
  );

  return (
    <Layout>
      <Section title="Лента публичных списков" right={headRight}>
        {!lists ? (
          <EmptyState title="Загрузка…" subtitle="Секунду" />
        ) : lists.length === 0 ? (
          <EmptyState
            title="Пока нет публичных списков"
            subtitle="Откройте свой список для всех — и он появится здесь"
          />
        ) : (
          <div className={grid}>
            {lists.map((l) => (
              <FeedCard key={l.id} list={l} onOpen={openPreview} />
            ))}
          </div>
        )}

        {error && (
          <div style={{ color: "crimson", marginTop: 12, fontSize: 14 }} role="alert">
            {error}
          </div>
        )}
      </Section>

      <Modal
        open={preview.open}
        onClose={closePreview}
        title={preview.list ? preview.list.title : "Список"}
        footer={
          preview.list && (
            <div className="row" style={{ justifyContent: "space-between", width: "100%" }}>
              <div style={{ opacity: 0.85 }}>
                Автор:{" "}
                {preview.list.owner?.displayName || preview.list.owner?.email || "Пользователь"}
              </div>
              <button className="button" onClick={() => navigate(`/list/${preview.list.id}`)}>
                Открыть полностью
              </button>
            </div>
          )
        }
      >
        {!preview.items ? (
          <EmptyState title="Загрузка…" subtitle="Подтягиваем элементы списка" />
        ) : preview.items.length === 0 ? (
          <EmptyState title="В этом списке пока пусто" />
        ) : (
          <div className="grid">
            {preview.items.map((it) => (
              <ItemTile key={it.id} item={it} />
            ))}
          </div>
        )}
      </Modal>
    </Layout>
  );
}
