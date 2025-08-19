import { useEffect, useState } from "react";
import { useLocation, Link } from "react-router-dom";
import Layout from "../app/Layout";
import Section from "../components/ui/Section";
import EmptyState from "../components/ui/EmptyState";
import ListCard from "../components/cards/ListCard";
import * as api from "../lib/api.firebase";
import { useAuth } from "../app/AuthProvider";

function PersonCard({ user }) {
  return (
    <div className="card" style={{ padding: 14, display: "grid", gap: 6 }}>
      <strong style={{ fontSize: 15 }}>{user.name || "Пользователь"}</strong>
      <div style={{ fontSize: 13, opacity: 0.8 }}>
        {user.email || "—"} {user.phone ? ` · ${user.phone}` : ""}
      </div>
      <div style={{ fontSize: 13, opacity: 0.8 }}>Публичных списков: {user.publicCount}</div>
      <div>
        <Link
          className="button"
          to={`/search?q=${encodeURIComponent(user.email || user.name || user.uid)}`}
        >
          Показать списки
        </Link>
      </div>
    </div>
  );
}

export default function Search() {
  const location = useLocation();
  const { user: me } = useAuth();
  const usp = new URLSearchParams(location.search);
  const q = usp.get("q") || "";

  const [loading, setLoading] = useState(true);
  const [people, setPeople] = useState([]);
  const [lists, setLists] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErr("");
      try {
        const users = await api.searchProfiles(q);
        const wl = await api.searchPublicWishlists(q);
        if (!alive) return;

        // если строка пустая — покажем себя (как бы «Мой профиль»)
        if (!q && me) {
          const mine = await api.searchProfiles(me.uid);
          setPeople(mine.length ? mine : users);
        } else {
          setPeople(users);
        }
        setLists(wl);
      } catch (e) {
        if (alive) setErr(e?.message || "Ошибка поиска");
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [q, me]);

  return (
    <Layout>
      <Section title={`Поиск${q ? `: «${q}»` : ""}`}>
        {loading ? (
          <EmptyState title="Ищем…" subtitle="Секундочку" />
        ) : err ? (
          <EmptyState title="Ошибка" subtitle={err} />
        ) : !people.length && !lists.length ? (
          <EmptyState
            title="Ничего не найдено"
            subtitle="Попробуйте имя (частично), email, телефон или uid"
          />
        ) : (
          <>
            {people.length > 0 && (
              <>
                <h3 style={{ margin: "8px 0 12px" }}>Пользователи</h3>
                <div className="grid" style={{ marginBottom: 24 }}>
                  {people.map((u) => (
                    <PersonCard key={u.uid} user={u} />
                  ))}
                </div>
              </>
            )}

            {lists.length > 0 && (
              <>
                <h3 style={{ margin: "8px 0 12px" }}>Публичные списки</h3>
                <div className="grid">
                  {lists.map((l) => (
                    <div key={l.id} className="card" style={{ padding: 14 }}>
                      <div style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>
                        {l.owner?.name || "Пользователь"}{" "}
                        {l.owner?.email ? `· ${l.owner.email}` : ""}
                      </div>
                      <ListCard
                        id={l.id}
                        title={l.title}
                        itemsCount={l.itemsCount ?? (l.items?.length || 0)}
                        tags={l.tags || []}
                        visibility={l.visibility || "private"}
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </Section>
    </Layout>
  );
}
