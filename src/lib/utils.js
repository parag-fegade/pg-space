import { SITE } from "../config.js";

/** 12000 → "₹12,000"; null → fallback text */
export function rupees(value, fallback = "On enquiry") {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return "₹" + value.toLocaleString("en-IN");
}

/** Today as YYYY-MM-DD in local time (for <input type="date" min>). */
export function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

/** "2027-01-15" → "15 Jan 2027" */
export function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/** Optional WhatsApp link (only when SITE.whatsappNumber is set). */
export function waLink(message) {
  const n = String(SITE.whatsappNumber || "").replace(/\D/g, "");
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(message)}` : "";
}

/** Set the browser tab title for a page. */
export const setTitle = (t) => {
  document.title = t ? `${t} | ${SITE.brand}` : `PG Rooms in Thane for Boys & Girls | ${SITE.brand}`;
};

/** "Beds left" text + tone for a room; null when availability isn't filled in. */
export function bedsInfo(room) {
  if (room.available_beds == null) return null;
  const n = room.available_beds;
  if (n <= 0) return { text: "Full", tone: "full" };
  return { text: n === 1 ? "1 bed left" : `${n} beds left`, tone: n === 1 ? "low" : "ok" };
}
