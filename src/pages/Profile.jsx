import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "../app/Layout";
import Section from "../components/ui/Section";
import EmptyState from "../components/ui/EmptyState";
import ListCard from "../components/cards/ListCard";
import { useAuth } from "../app/AuthProvider";
import * as api from "../lib/api.firebase";

export default function Profile() {
  const { id } = useParams(); // id: 'me' | <uid>
  const { user } = useAuth();
  const myUid = user?.uid || null;

  const targetUid = useMemo(() => {
    if (id === "me") return myUid || null;
    return id || null;
  }, [id, myUid]);

  const amOwner = !!myUid && targetUid === myUid;

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [profile, setProfile] = useState(null);
  const [lists, setLists] = useState([]);

  useEffect(() => {
    let alive = true;

    async function load() {
      setLoading(true);
      setErr("");
      setProfile(null);
      setLists([]);

      if (!targetUid) {
        setLoading(false);
        return;
      }

      try {
        const p = (await api.getProfile)
          ? await api.getProfile(targetUid)
          : (await import("../lib/api.firebase")).then((m) => m.getProfile(targetUid));

        if (!alive) return;

        if (!p && amOwner) {
          try {
            await api.upsertProfile({
              uid: myUid,
              displayName: user?.displayName || "",
              email: user?.email || "",
              phoneNumber: user?.phoneNumber || "",
            });
            const p2 = await (api.getProfile
              ? api.getProfile(targetUid)
              : (await import("../lib/api.firebase")).then((m) => m.getProfile(targetUid)));
            if (!alive) return;
            setProfile(p2);
          } catch (e) {
            setProfile(null);
          }
        } else {
          setProfile(p);
        }

        let rows = [];
        if (amOwner) {
          rows = await api.getMyLists(targetUid);
        } else if (api.getPublicListsByOwner) {
          rows = await api.getPublicListsByOwner(targetUid);
        } else {
          rows = [];
        }
        if (!alive) return;
        setLists(rows);
      } catch (e) {
        if (!alive) return;
        setErr(e?.message || "Ошибка");
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, [targetUid, amOwner, myUid, user]);

  if (id === "me" && !myUid) {
    return (
      <Layout>
        <EmptyState
          title="Требуется вход"
          subtitle="Авторизуйтесь, чтобы открыть профиль"
          action={
            <Link className="button" to="/login">
              Войти
            </Link>
          }
        />
      </Layout>
    );
  }

  if (loading) {
    return (
      <Layout>
        <EmptyState title="Загрузка профиля…" subtitle="Секундочку" />
      </Layout>
    );
  }

  if (err) {
    return (
      <Layout>
        <EmptyState
          title="Ошибка загрузки"
          subtitle={err}
          action={
            <Link className="button" to="/lists">
              К моим спискам
            </Link>
          }
        />
      </Layout>
    );
  }

  if (!profile) {
    return (
      <Layout>
        <EmptyState
          title="Профиль не найден"
          subtitle="Такого пользователя нет или профиль ещё не создан"
          action={
            <Link className="button" to="/lists">
              К моим спискам
            </Link>
          }
        />
      </Layout>
    );
  }

  const title = profile.name || "Профиль пользователя";
  const sub = [profile.email, profile.phone].filter(Boolean).join(" · ");

  return (
    <Layout>
      <Section
        title={title}
        right={
          <Link className="button" to="/search?q=">
            Поиск
          </Link>
        }
      >
        {sub && <div style={{ marginBottom: 14, opacity: 0.8 }}>{sub}</div>}

        {lists.length === 0 ? (
          <EmptyState
            title={amOwner ? "У вас пока нет списков" : "Нет публичных списков"}
            subtitle={
              amOwner ? "Создайте первый вишлист" : "У пользователя нет публичных вишлистов"
            }
            action={
              amOwner && (
                <Link to="/lists" className="button">
                  К спискам
                </Link>
              )
            }
          />
        ) : (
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
        )}
      </Section>
    </Layout>
  );
}
