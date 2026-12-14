/* =========================================================================
   Data layer: every database call the site makes goes through here.
   Modes:
     "supabase"     : VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are set (production)
     "demo"         : VITE_DEMO=true; sample data kept in this browser's localStorage
     "unconfigured" : neither; the site shows a friendly "coming soon" state
   ========================================================================= */
import { createClient } from "@supabase/supabase-js";
import * as demo from "./demo.js";

const URL_ = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const BUCKET = "room-photos";

export const MODE =
  URL_ && KEY && !URL_.includes("YOUR-PROJECT") ? "supabase"
  : import.meta.env.VITE_DEMO === "true" ? "demo"
  : "unconfigured";

const sb = MODE === "supabase" ? createClient(URL_, KEY) : null;

const NOT_READY = "The listings database isn't connected yet.";

/** Throw a readable error from a Supabase response. */
function check({ data, error }) {
  if (error) throw new Error(error.message || "Something went wrong");
  return data;
}

/* ---------- Photos ---------- */

/** Storage path → public URL (full URLs and demo data: URLs pass through). */
export function photoUrl(path) {
  if (!path) return "";
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  if (MODE === "supabase") return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  return `${import.meta.env.BASE_URL}${path}`;
}

/** Resize + convert an image file to WebP in the browser before upload. */
export async function toWebp(file, maxSide = 1600, quality = 0.82) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close?.();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process image"))), "image/webp", quality)
  );
}

/** Upload one photo; returns its storage path. */
export async function uploadPhoto(file) {
  if (MODE === "demo") return demo.uploadPhoto(await toWebp(file, 900, 0.7));
  if (!sb) throw new Error(NOT_READY);
  const blob = await toWebp(file);
  const path = `rooms/${crypto.randomUUID()}.webp`;
  check(await sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/webp", cacheControl: "31536000", upsert: false }));
  return path;
}

export async function deletePhotos(paths) {
  const own = paths.filter((p) => p && !/^(https?:|data:)/.test(p));
  if (!own.length || MODE !== "supabase") return;
  check(await sb.storage.from(BUCKET).remove(own));
}

/* ---------- Public: listings ---------- */

const ROOM_SELECT = "*, property:properties(*)";

export async function listRooms() {
  if (MODE === "demo") return demo.listRooms({ publishedOnly: true });
  if (!sb) return [];
  return check(await sb.from("rooms").select(ROOM_SELECT).eq("is_published", true).order("created_at", { ascending: false }));
}

export async function getRoom(id) {
  if (MODE === "demo") return demo.getRoom(id);
  if (!sb) return null;
  return check(await sb.from("rooms").select(ROOM_SELECT).eq("id", id).maybeSingle());
}

/* ---------- Public: enquiries ---------- */

export async function submitEnquiry(enquiry) {
  if (MODE === "demo") return demo.submitEnquiry(enquiry);
  if (!sb) throw new Error("Enquiries can't be sent yet: " + NOT_READY);
  // No .select() after insert: visitors may add enquiries but not read them back.
  check(await sb.from("enquiries").insert(enquiry));
}

/* ---------- Admin: auth ---------- */

export async function getSession() {
  if (MODE === "demo") return demo.getSession();
  if (!sb) return null;
  return (await sb.auth.getSession()).data.session;
}

export function onAuthChange(cb) {
  if (MODE === "demo") return demo.onAuthChange(cb);
  if (!sb) return () => {};
  const { data } = sb.auth.onAuthStateChange((_e, session) => cb(session));
  return () => data.subscription.unsubscribe();
}

export async function signIn(email, password) {
  if (MODE === "demo") return demo.signIn(email);
  if (!sb) throw new Error(NOT_READY);
  check(await sb.auth.signInWithPassword({ email, password }));
}

export async function signOut() {
  if (MODE === "demo") return demo.signOut();
  if (sb) await sb.auth.signOut();
}

export async function isAdmin() {
  if (MODE === "demo") return true;
  if (!sb) return false;
  return check(await sb.rpc("is_admin")) === true;
}

/* ---------- Admin: rooms & properties ---------- */

export async function adminListRooms() {
  if (MODE === "demo") return demo.listRooms({ publishedOnly: false });
  return check(await sb.from("rooms").select(ROOM_SELECT).order("created_at", { ascending: false }));
}

/** Insert (no id) or update (with id). Returns the saved row. */
export async function saveRoom(room) {
  // eslint-disable-next-line no-unused-vars
  const { property, created_at, updated_at, ...row } = room;
  if (MODE === "demo") return demo.saveRoom(row);
  const q = row.id ? sb.from("rooms").update(row).eq("id", row.id) : sb.from("rooms").insert(row);
  return check(await q.select(ROOM_SELECT).single());
}

/** Quick inline updates from the rooms table (beds left, published). */
export async function patchRoom(id, patch) {
  if (MODE === "demo") return demo.patchRoom(id, patch);
  return check(await sb.from("rooms").update(patch).eq("id", id).select(ROOM_SELECT).single());
}

export async function deleteRoom(room) {
  if (MODE === "demo") return demo.deleteRoom(room.id);
  check(await sb.from("rooms").delete().eq("id", room.id));
  await deletePhotos(room.photos || []).catch(() => {}); // best effort
}

export async function adminListProperties() {
  if (MODE === "demo") return demo.listProperties();
  return check(await sb.from("properties").select("*").order("name"));
}

export async function saveProperty(p) {
  // eslint-disable-next-line no-unused-vars
  const { created_at, updated_at, ...row } = p;
  if (MODE === "demo") return demo.saveProperty(row);
  const q = row.id ? sb.from("properties").update(row).eq("id", row.id) : sb.from("properties").insert(row);
  return check(await q.select("*").single());
}

export async function deleteProperty(id) {
  if (MODE === "demo") return demo.deleteProperty(id);
  check(await sb.from("properties").delete().eq("id", id));
}

/* ---------- Admin: enquiries ---------- */

export async function listEnquiries() {
  if (MODE === "demo") return demo.listEnquiries();
  return check(await sb.from("enquiries").select("*").order("created_at", { ascending: false }).limit(500));
}

export async function setEnquiryStatus(id, status) {
  if (MODE === "demo") return demo.setEnquiryStatus(id, status);
  check(await sb.from("enquiries").update({ status }).eq("id", id));
}

export async function deleteEnquiry(id) {
  if (MODE === "demo") return demo.deleteEnquiry(id);
  check(await sb.from("enquiries").delete().eq("id", id));
}
