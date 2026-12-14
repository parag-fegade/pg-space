/* Small shared building blocks for the admin panel. */
import { createContext, useCallback, useContext, useState } from "react";
import Icon from "../../components/Icon.jsx";

/* ---------- Toast notifications ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((text, tone = "ok") => {
    const id = Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <p key={t.id} className={`toast tone-${t.tone}`}>
            <Icon name={t.tone === "error" ? "close" : "check"} /> {t.text}
          </p>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- Labelled form field ---------- */
export function Field({ label, hint, error, children, className = "" }) {
  return (
    <label className={`a-field ${error ? "has-error" : ""} ${className}`}>
      <span className="a-label">{label}</span>
      {children}
      {hint && !error && <span className="a-hint">{hint}</span>}
      {error && <span className="error">{error}</span>}
    </label>
  );
}

/* ---------- Amenity checkboxes ---------- */
export function AmenityPicker({ options, value, onChange }) {
  const toggle = (a) => onChange(value.includes(a) ? value.filter((x) => x !== a) : [...value, a]);
  return (
    <div className="amenity-picker">
      {options.map(([label, icon]) => (
        <label key={label} className="check-pill">
          <input type="checkbox" checked={value.includes(label)} onChange={() => toggle(label)} />
          <span><Icon name={icon} /> {label}</span>
        </label>
      ))}
    </div>
  );
}

/* ---------- Switch ---------- */
export function Switch({ checked, onChange, label, disabled }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="toggle-ui" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}

/** Confirm before destructive actions. */
export const confirmAction = (msg) => window.confirm(msg);

/** Convert "", "12" → null / 12 for number inputs. */
export const numOrNull = (v) => (v === "" || v === null || v === undefined ? null : Number(v));
