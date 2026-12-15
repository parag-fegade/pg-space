/* =========================================================================
   Data layer. Rooms come from src/rooms.js (no database); enquiries are
   emailed through Web3Forms (https://web3forms.com).
   ========================================================================= */
import { LISTINGS } from "../rooms.js";
import { SITE } from "../config.js";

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

/* ---------- Enquiries (Web3Forms) ---------- */

const LABELS = {
  room_label: "Room",
  name: "Name",
  phone: "Mobile",
  email: "Email",
  gender: "Gender",
  occupation: "Occupation",
  sharing: "Room type",
  move_in: "Move-in date",
  message: "Message",
};

export async function submitEnquiry(enquiry) {
  const key = SITE.web3formsKey;
  if (!key) {
    if (import.meta.env.DEV) {
      console.info("[dev] Enquiry not sent (no Web3Forms key in src/config.js):", enquiry);
      return;
    }
    throw new Error("the enquiry form isn't set up yet.");
  }

  // Readable field names in the email; empty fields left out.
  const fields = {};
  for (const [k, label] of Object.entries(LABELS)) {
    if (enquiry[k] != null && enquiry[k] !== "") fields[label] = enquiry[k];
  }

  let res;
  try {
    res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: key,
        subject: `New PG enquiry from ${enquiry.name}${enquiry.room_label ? ` (${enquiry.room_label})` : ""}`,
        from_name: `${SITE.brand} website`,
        ...(enquiry.email ? { replyto: enquiry.email } : {}),
        ...fields,
      }),
    });
  } catch {
    throw new Error("check your internet connection.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.message || "the server didn't accept it.");
}
