/* =========================================================================
   DEMO backend (only used when VITE_DEMO=true and Supabase isn't configured).
   Keeps sample data in this browser's localStorage so the whole site and the
   admin panel can be tried locally. Rents below are SAMPLE values for testing.
   ========================================================================= */

const KEY = "spacepg-demo-db-v2";
const SESSION_KEY = "spacepg-demo-session";
const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));
const now = () => new Date().toISOString();
const uid = () => crypto.randomUUID();

function seed() {
  const p1 = {
    id: uid(),
    name: "Space PG Waghbil",
    area: "Waghbil, Thane West",
    address: "B19/44, Vijay Nagri Annex, Waghbil Naka, Ghodbunder Road, Thane West, Maharashtra 400615",
    map_url: "https://www.google.com/maps?q=Vijay+Nagari+Annex,+Waghbil,+Thane+West&output=embed",
    description: "",
    amenities: ["Water purifier", "Geyser", "Wi-Fi", "Washing machine", "Kitchen", "Gas stove", "Gym", "Swimming pool"],
    is_published: true,
    created_at: now(),
    updated_at: now(),
  };
  const inRoom = ["Bed", "Mattress", "Pillow", "Cupboard", "Dressing table"];
  const room = (o) => ({
    id: uid(), property_id: p1.id, ac: true, amenities: inRoom, description: "", photos: [],
    is_published: true, created_at: now(), updated_at: now(), deposit: null, ...o,
  });
  // Real property photos from public/images/pg (see scripts/optimize_images.py)
  const pics = (...names) => names.map((n) => `images/pg/${n}-1600.webp`);
  return {
    properties: [p1],
    rooms: [
      room({ title: "[Sample] Double sharing room A", sharing: 2, gender: "girls", rent: 9000, total_beds: 2, available_beds: 1, photos: pics("double-room-1", "double-room-2", "kitchen") }),
      room({ title: "[Sample] Triple sharing room B", sharing: 3, gender: "boys", rent: 7000, total_beds: 3, available_beds: 2, photos: pics("triple-room-1", "triple-room-2", "kitchen") }),
      room({ title: "[Sample] Triple sharing room C", sharing: 3, gender: "girls", rent: 7500, total_beds: 3, available_beds: 0, photos: pics("triple-room-2", "triple-room-1") }),
      room({ title: "[Sample] Double sharing room D (draft)", sharing: 2, gender: "boys", rent: 9500, total_beds: 2, available_beds: 2, is_published: false, photos: pics("double-room-2") }),
    ],
    enquiries: [],
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* fall through */ }
  const db = seed();
  save(db);
  return db;
}
function save(db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    throw new Error("Demo storage is full: remove some photos (browser storage is limited to ~5 MB).");
  }
}

const withProperty = (db, r) => ({ ...r, property: db.properties.find((p) => p.id === r.property_id) || null });

export async function listRooms({ publishedOnly }) {
  await delay();
  const db = load();
  return db.rooms
    .filter((r) => !publishedOnly || (r.is_published && db.properties.find((p) => p.id === r.property_id)?.is_published))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((r) => withProperty(db, r));
}

export async function getRoom(id) {
  const rooms = await listRooms({ publishedOnly: !getSessionSync() });
  return rooms.find((r) => r.id === id) || null;
}

export async function saveRoom(row) {
  await delay();
  const db = load();
  if (row.available_beds > row.total_beds) throw new Error("Beds available can't be more than total beds.");
  let saved;
  if (row.id) {
    db.rooms = db.rooms.map((r) => (r.id === row.id ? (saved = { ...r, ...row, updated_at: now() }) : r));
  } else {
    saved = { ...row, id: uid(), created_at: now(), updated_at: now() };
    db.rooms.push(saved);
  }
  save(db);
  return withProperty(db, saved);
}

export async function patchRoom(id, patch) {
  return saveRoom({ ...load().rooms.find((r) => r.id === id), ...patch });
}

export async function deleteRoom(id) {
  await delay();
  const db = load();
  db.rooms = db.rooms.filter((r) => r.id !== id);
  save(db);
}

export async function listProperties() {
  await delay();
  return [...load().properties].sort((a, b) => a.name.localeCompare(b.name));
}

export async function saveProperty(row) {
  await delay();
  const db = load();
  let saved;
  if (row.id) db.properties = db.properties.map((p) => (p.id === row.id ? (saved = { ...p, ...row, updated_at: now() }) : p));
  else db.properties.push((saved = { ...row, id: uid(), created_at: now(), updated_at: now() }));
  save(db);
  return saved;
}

export async function deleteProperty(id) {
  await delay();
  const db = load();
  db.properties = db.properties.filter((p) => p.id !== id);
  db.rooms = db.rooms.filter((r) => r.property_id !== id); // cascade, like the real DB
  save(db);
}

export async function uploadPhoto(blob) {
  const dataUrl = await new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(fr.result);
    fr.onerror = rej;
    fr.readAsDataURL(blob);
  });
  return dataUrl;
}

export async function submitEnquiry(e) {
  await delay(400);
  const db = load();
  db.enquiries.unshift({ ...e, id: uid(), status: "new", created_at: now() });
  save(db);
}

export async function listEnquiries() {
  await delay();
  return load().enquiries;
}
export async function setEnquiryStatus(id, status) {
  const db = load();
  db.enquiries = db.enquiries.map((e) => (e.id === id ? { ...e, status } : e));
  save(db);
}
export async function deleteEnquiry(id) {
  const db = load();
  db.enquiries = db.enquiries.filter((e) => e.id !== id);
  save(db);
}

/* ---- fake auth: any email/password works in demo ---- */
const listeners = new Set();
function getSessionSync() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
export async function getSession() { return getSessionSync(); }
export function onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb); }
export async function signIn(email) {
  await delay(300);
  const s = { user: { email: email || "demo@example.com" } };
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  listeners.forEach((cb) => cb(s));
}
export async function signOut() {
  localStorage.removeItem(SESSION_KEY);
  listeners.forEach((cb) => cb(null));
}
