import Layout from "../app/Layout";
import EmptyState from "../components/ui/EmptyState";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <Layout>
      <EmptyState
        title="Страница не найдена"
        subtitle="Проверьте адрес"
        action={
          <Link className="button" to="/">
            На главную
          </Link>
        }
      />
    </Layout>
  );
}
