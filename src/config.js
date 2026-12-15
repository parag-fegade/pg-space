/* =========================================================================
   SITE SETTINGS: brand, contact details, amenity list and FAQ.
   Rooms and properties are NOT here: they are in src/rooms.js.
   After editing this file: npm run build, then upload dist/ (see README).
   ========================================================================= */

export const SITE = {
  brand: "Space PG",
  tagline: "Designed to be your perfect home away from home in Thane.",
  city: "Thane",

  // Optional contact details: leave empty to hide them on the site.
  whatsappNumber: "",   // e.g. "919876543210" (adds a WhatsApp button next to enquiry forms)
  phoneNumbers: [],     // e.g. ["7021807813"]
  contactEmail: "",     // e.g. "hello@spacepg.in" (shown in the footer)

  // Enquiry form -> your email, via Web3Forms. Get a free access key at
  // https://web3forms.com (enter the email that should receive enquiries) and paste it here.
  // This key is meant to be public: it can only send email to you.
  web3formsKey: "",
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

/* FAQ: replace the [Placeholder: ...] answers with your real policies. */
export const FAQ = [
  {
    q: "What is the rent and deposit?",
    a: "Rent and deposit depend on the room and are shown on each room's page. Send an enquiry to confirm current availability.",
  },
  { q: "Is food provided?", a: "[Placeholder: add whether meals are included.]" },
  { q: "What are the visiting rules?", a: "[Placeholder: add visiting hours and guest policy.]" },
  { q: "What is the notice period?", a: "[Placeholder: add the notice period required before moving out.]" },
  {
    q: "Are there separate floors for boys and girls?",
    a: "[Placeholder: describe how accommodation for boys and girls is arranged.] Each room's page shows whether it is for boys, girls, or both.",
  },
];
