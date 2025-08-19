import { useEffect } from "react";

export default function Modal({ open, onClose, title, children, footer = null }) {
  useEffect(() => {
    if (!open) return;
    const h = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.3)",
        display: "grid",
        placeItems: "center",
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <div
        className="card"
        style={{ width: "min(560px, 92vw)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button className="button" onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </div>
        <div style={{ marginTop: "1rem" }}>{children}</div>
        {footer && (
          <div
            style={{ marginTop: "1rem", display: "flex", gap: "8px", justifyContent: "flex-end" }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
