import { CONFIG } from "../config.js";

/** 12000 → "₹12,000"; anything that isn't a number → "₹____" */
export function rupees(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "₹____";
  return "₹" + value.toLocaleString("en-IN");
}

/** Path to a file in public/images, respecting the build's base URL. */
export const imageUrl = (file) => `${import.meta.env.BASE_URL}images/${file}`;

/** https://wa.me/<number>?text=<message> */
export function waLink(message) {
  const number = String(CONFIG.whatsappNumber).replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Open WhatsApp in a new tab; fall back to the same tab if pop-ups are blocked.
 * ("noopener" as a window feature makes window.open return null, so we clear opener manually.)
 */
export function openWhatsApp(message) {
  const url = waLink(message);
  const win = window.open(url, "_blank");
  if (win) win.opener = null;
  else window.location.href = url;
}

export const generalMessage = () =>
  `Hi ${CONFIG.pgName}, I'd like to know more about your PG in Waghbil, Thane West. Please share availability and details.`;

export const roomMessage = (room) =>
  `Hi ${CONFIG.pgName}, I'm interested in a ${room} bed at your PG in Waghbil, Thane West. Please share availability and details.`;

/** Today's date as YYYY-MM-DD in local time (for <input type="date" min>). */
export function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

/** "2027-01-15" → "15 Jan 2027" */
export function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth-scroll to a section by id (instant if reduced motion is on). */
export function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}
