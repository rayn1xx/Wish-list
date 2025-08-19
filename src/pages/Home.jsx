import Layout from "../app/Layout";
import Section from "../components/ui/Section";
import ListCard from "../components/cards/ListCard";
import EmptyState from "../components/ui/EmptyState";
import { api } from "../lib/mockApi";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function Home() {
  const [top, setTop] = useState(null);

  useEffect(() => {
    api.getMyLists().then((ls) => setTop(ls.slice(0, 3)));
  }, []);

  return (
    <Layout>
      <section className="card" style={{ marginTop: "1rem" }}>
        <h1 style={{ marginTop: 0 }}>Т-лист</h1>
        <p>
          Создавайте списки желаний, делитесь ссылками и отмечайте покупки. Вдохновляйтесь чужими
          идеями.
        </p>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <Link className="button" to="/lists">
            Мои списки
          </Link>
          <Link className="button" to="/feed" aria-label="Перейти в ленту">
            Лента
          </Link>
        </div>
      </section>

      <Section title="Популярное">
        {!top ? (
          <EmptyState title="Загрузка…" subtitle="Подтягиваем лучшие списки" />
        ) : top.length === 0 ? (
          <EmptyState
            title="Ещё пусто"
            subtitle="Создайте свой первый список"
            action={
              <Link className="button" to="/lists">
                Создать
              </Link>
            }
          />
        ) : (
          <div className="grid">
            {top.map((l) => (
              <ListCard
                key={l.id}
                id={l.id}
                title={l.title}
                itemsCount={l.itemsCount}
                tags={l.tags}
              />
            ))}
          </div>
        )}
      </Section>
    </Layout>
  );
}
