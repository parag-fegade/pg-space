/* =========================================================================
   Data layer. Rooms come from src/rooms.js (no database).
   Enquiries are WhatsApp messages: see components/EnquiryForm.jsx.
   ========================================================================= */
import { LISTINGS } from "../rooms.js";

/* ---------- Photos ---------- */

/**
 * Photo name from rooms.js -> URL. size: "1600" (full) or "800" (cards).
 * Full URLs and paths with a file extension are used as they are.
 */
export function photoUrl(name, size = "1600") {
  if (!name) return "";
  if (/^(https?:|data:|blob:)/.test(name)) return name;
  if (/\.\w{3,4}$/.test(name)) return `${import.meta.env.BASE_URL}${name.replace(/^\//, "")}`;
  return `${import.meta.env.BASE_URL}images/pg/${name}-${size}.webp`;
}

/* ---------- Listings ---------- */

export async function listRooms() {
  return LISTINGS;
}

export async function getRoom(id) {
  return LISTINGS.find((r) => r.id === id) || null;
}
