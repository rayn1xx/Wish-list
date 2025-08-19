import Layout from "../app/Layout";
import { useState } from "react";
import { signInEmail, signInGoogle, signUpEmail } from "../lib/auth";
import { useLocation, useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const nav = useNavigate();
  const loc = useLocation();
  const backTo = loc.state?.from?.pathname || "/";

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    try {
      if (mode === "login") {
        await signInEmail(email, pass);
      } else {
        await signUpEmail(email, pass, name);
      }
      nav(backTo, { replace: true });
    } catch (e) {
      setErr("Ошибка: " + (e?.message || "не удалось выполнить действие"));
    }
  }

  async function onGoogle() {
    setErr("");
    try {
      await signInGoogle();
      nav(backTo, { replace: true });
    } catch (e) {
      setErr("Ошибка Google Sign‑In");
    }
  }

  return (
    <Layout>
      <section className="card auth-card" style={{ maxWidth: 480, margin: "2rem auto" }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <button
            className="button"
            onClick={() => setMode("login")}
            aria-pressed={mode === "login"}
          >
            Войти
          </button>
          <button
            className="button"
            onClick={() => setMode("signup")}
            aria-pressed={mode === "signup"}
          >
            Регистрация
          </button>
        </div>

        <form onSubmit={onSubmit}>
          {mode === "signup" && (
            <>
              <label>
                Имя
                <br />
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Иван" />
              </label>
              <br />
              <br />
            </>
          )}
          <label>
            Email
            <br />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <br />
          <br />
          <label>
            Пароль
            <br />
            <input
              required
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
            />
          </label>
          {err && <div style={{ color: "crimson", marginTop: 8 }}>{err}</div>}
          <button className="button" type="submit" style={{ marginTop: 12 }}>
            {mode === "login" ? "Войти" : "Зарегистрироваться"}
          </button>
        </form>

        <hr style={{ margin: "1rem 0" }} />
        <button className="button" onClick={onGoogle}>
          Войти через Google
        </button>

        <p style={{ opacity: 0.7, marginTop: 12 }}>
          Вернуться на <Link to="/">главную</Link>
        </p>
      </section>
    </Layout>
  );
}
