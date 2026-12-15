/* =========================================================================
   SITE SETTINGS: brand, contact details, amenity list and FAQ.
   Rooms and properties are NOT here: they are in src/rooms.js.
   After editing this file: npm run build, then upload dist/ (see README).
   ========================================================================= */

export const SITE = {
  brand: "Space PG",
  tagline: "Designed to be your perfect home away from home in Thane.",
  city: "Thane",

  // Enquiries come ONLY as WhatsApp messages to this number (no calls).
  // The enquiry form opens WhatsApp with the visitor's details filled in.
  whatsappNumber: "917021807813",        // country code + number, digits only
  whatsappDisplay: "+91 70218 07813",    // how it's written on the site

  // Optional: shown in the footer when filled in.
  contactEmail: "",     // e.g. "hello@spacepg.in"
};

/* Photos of the property for the "A look inside" gallery on the home page.
   Files live in public/images/pg/ (made by scripts/optimize_images.py from images/).
   `name` = file name without the -800/-1600.webp ending. First photo = large tile. */
export const PROPERTY_PHOTOS = [
  { name: "triple-room-1", caption: "Triple sharing room" },
  { name: "double-room-1", caption: "Double sharing room with wardrobes" },
  { name: "kitchen", caption: "Kitchen with gas stove and washing machine" },
  { name: "double-room-2", caption: "Double sharing room" },
  { name: "triple-room-2", caption: "Triple sharing room, another view" },
].map((p) => ({
  ...p,
  small: `${import.meta.env.BASE_URL}images/pg/${p.name}-800.webp`,
  src: `${import.meta.env.BASE_URL}images/pg/${p.name}-1600.webp`,
  alt: p.caption,
}));

/* Amenity checklist used by the admin panel and shown with icons on room pages.
   [label, icon name in components/Icon.jsx] */
export const AMENITIES = [
  ["Bed", "bed"],
  ["Dressing table", "dressing"],
  ["Cupboard", "cupboard"],
  ["AC", "ac"],
  ["Mattress", "mattress"],
  ["Pillow", "pillow"],
  ["Water purifier", "purifier"],
  ["Geyser", "geyser"],
  ["Wi-Fi", "wifi"],
  ["Washing machine", "washer"],
  ["Kitchen", "kitchen"],
  ["Gas stove", "stove"],
  ["Gym", "gym"],
  ["Swimming pool", "pool"],
];
export const AMENITY_ICON = Object.fromEntries(AMENITIES);

export const GENDER_LABEL = { boys: "Boys", girls: "Girls", any: "Boys & Girls" };
export const SHARING_LABEL = (n) =>
  ({ 1: "Single", 2: "Double sharing", 3: "Triple sharing" }[n] || `${n} sharing`);

/* FAQ shown on the home page. Only confirmed facts; anything not yet confirmed
   points visitors to WhatsApp. Edit the answers when your policies are decided. */
const ASK = `Please message us on WhatsApp at ${SITE.whatsappDisplay} and we'll let you know.`;

export const FAQ = [
  {
    q: "How do I enquire?",
    a: `Send us a WhatsApp message at ${SITE.whatsappDisplay}, or fill in the enquiry form on this site, which opens WhatsApp with your details filled in. We take enquiries by WhatsApp message only, so please don't call.`,
  },
  {
    q: "Who can stay at Space PG?",
    a: "Boys and girls, both students and working professionals. Each room's listing shows whether it is for boys, girls or both.",
  },
  {
    q: "What types of rooms are available?",
    a: "Double sharing (2 beds in a room) and triple sharing (3 beds in a room), on a cot basis.",
  },
  {
    q: "What does \"cot basis\" mean?",
    a: "You rent one bed (cot) in a shared room and pay only for your own bed, not the whole room.",
  },
  {
    q: "What facilities are included?",
    a: "Rooms come with a bed, mattress, pillow, cupboard, dressing table and AC. Residents also have a water purifier, geyser, Wi-Fi, washing machine, a kitchen with gas stove, a gym and a swimming pool.",
  },
  {
    q: "Where is Space PG located?",
    a: "B19/44, Vijay Nagri Annex, Waghbil Naka, Ghodbunder Road, Thane West, Maharashtra 400615. Public transport is easy to reach, and banks, ATMs, hospitals, grocery stores and restaurants are nearby.",
  },
  {
    q: "What is the rent and deposit?",
    a: `Rent and deposit depend on the room and are shown on each room's page once listed. For current prices and availability, message us on WhatsApp at ${SITE.whatsappDisplay}.`,
  },
  {
    q: "Can I see the room before booking?",
    a: `Message us on WhatsApp at ${SITE.whatsappDisplay} to ask about visiting the room.`,
  },
  {
    q: "Is food provided?",
    a: `There is a shared kitchen with a gas stove for residents. For details about meals, ${ASK.charAt(0).toLowerCase() + ASK.slice(1)}`,
  },
  { q: "Are electricity and other charges included in the rent?", a: ASK },
  { q: "What are the visiting rules and timings?", a: ASK },
  { q: "What is the notice period?", a: ASK },
  {
    q: "Are there separate floors for boys and girls?",
    a: `Each room's listing shows whether it is for boys, girls or both. For how accommodation is arranged, ${ASK.charAt(0).toLowerCase() + ASK.slice(1)}`,
  },
];
