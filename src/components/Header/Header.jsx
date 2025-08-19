import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

import ThemeToggle from "../ThemeToggle/ThemeToggle";
import styles from "./Header.module.css";

import { useAuth } from "../../app/AuthProvider";
import { logout } from "../../lib/auth";

export default function Header() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthed, user } = useAuth();

  useEffect(() => {
    const usp = new URLSearchParams(location.search);
    setQ(usp.get("q") || "");
  }, [location.search]);

  const onSubmit = (e) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className={styles.header} role="banner">
      <div className={styles.inner}>
        <Link to="/" className={styles.brand} aria-label="На главную">
          <span className={styles.brandBadge}>T</span> Wish
        </Link>

        <nav className={styles.nav} aria-label="Главная навигация">
          <NavLink to="/lists" className={({ isActive }) => (isActive ? styles.active : undefined)}>
            Мои списки
          </NavLink>
          <NavLink to="/feed" className={({ isActive }) => (isActive ? styles.active : undefined)}>
            Лента
          </NavLink>
          <NavLink to="/u/me" className={({ isActive }) => (isActive ? styles.active : undefined)}>
            Профиль
          </NavLink>
        </nav>

        <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
          <form
            className={styles.searchForm}
            role="search"
            aria-label="Поиск по вишлистам"
            onSubmit={onSubmit}
          >
            <input
              className={styles.searchInput}
              placeholder="Поиск…"
              aria-label="Строка поиска"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button className="button" type="submit">
              Найти
            </button>
          </form>

          <ThemeToggle />

          {isAuthed ? (
            <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
              <span
                style={{
                  opacity: 0.7,
                  maxWidth: 180,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
                title={user?.displayName || user?.email}
              >
                {user?.displayName || user?.email}
              </span>
              <button className="button" onClick={() => logout()}>
                Выйти
              </button>
            </div>
          ) : (
            <button className="button" onClick={() => navigate("/login")}>
              Войти
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
