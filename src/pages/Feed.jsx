import Layout from "../app/Layout";
import Section from "../components/ui/Section";
import EmptyState from "../components/ui/EmptyState";
import { api } from "../lib/mockApi";
import { useEffect, useState } from "react";

export default function Feed() {
  const [feed, setFeed] = useState(null);

  useEffect(() => {
    api.getFeed().then(setFeed);
  }, []);

  return (
    <Layout>
      <Section title="Лента">
        {!feed ? (
          <EmptyState title="Загружаем ленту…" subtitle="Много всего интересного" />
        ) : feed.length === 0 ? (
          <EmptyState title="В ленте пока пусто" subtitle="Подпишитесь на авторов" />
        ) : (
          <div className="grid">
            {feed.map((ev) => (
              <article key={ev.id} className="card" aria-label="Событие ленты">
                <div style={{ opacity: 0.7, fontSize: 12 }}>{ev.author}</div>
                <strong style={{ display: "block", marginTop: 4 }}>{ev.title}</strong>
              </article>
            ))}
          </div>
        )}
      </Section>
    </Layout>
  );
}
