import { useTheme } from "../../app/ThemeProvider";

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button className="button" onClick={toggle} aria-pressed={theme === "dark"}>
      {theme === "dark" ? "☀️ Светлая" : "🌙 Тёмная"}
    </button>
  );
}
