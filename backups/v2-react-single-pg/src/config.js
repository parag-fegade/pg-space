/* =========================================================================
   SITE SETTINGS: edit this file to update the website.
   After editing, run `npm run build` and upload the new `dist` folder
   (see README.md).
   ========================================================================= */

export const CONFIG = {
  // Your PG's name, shown in the header, footer and WhatsApp messages.
  pgName: "PG Name",

  // WhatsApp number with country code, digits only: 91 followed by the 10-digit mobile.
  // Example: "919876543210"
  whatsappNumber: "91XXXXXXXXXX",

  // Monthly rent per bed, as numbers (e.g. 9000). Leave as null to show "₹____".
  rent: {
    double: null,
    triple: null,
  },

  // Security deposit as a number (e.g. 10000), or null to show "₹____".
  deposit: null,

  // Google Maps embed URL. Google Maps > search your PG > Share > Embed a map >
  // copy only the https://... part inside src="...". Default shows the area by address.
  mapEmbedUrl:
    "https://www.google.com/maps?q=Vijay+Nagari+Annex,+Waghbil,+Thane+West&output=embed",

  // Photo filenames inside public/images (WebP recommended).
  // Until a file exists, a labelled placeholder is shown instead.
  photos: {
    hero: "hero.webp",
    double: "room-double.webp",
    triple: "room-triple.webp",
    // Gallery: add, remove or reorder freely. Photos with the same caption are
    // grouped under one filter button (e.g. all "Rooms" photos).
    gallery: [
      { file: "gallery-room-1.webp", caption: "Rooms" },
      { file: "gallery-room-2.webp", caption: "Rooms" },
      { file: "gallery-kitchen.webp", caption: "Kitchen" },
      { file: "gallery-gym.webp", caption: "Gym" },
      { file: "gallery-pool.webp", caption: "Swimming pool" },
      { file: "gallery-building.webp", caption: "Building" },
    ],
  },

  // FAQ: replace the [Placeholder: ...] answers with your real policies.
  // In answers, {double}, {triple} and {deposit} are replaced with the amounts above.
  faq: [
    {
      q: "What is the rent and deposit?",
      a: "Double sharing: {double} per month per bed. Triple sharing: {triple} per month per bed. Deposit: {deposit}. Message us on WhatsApp to check current availability.",
    },
    {
      q: "Is food provided?",
      a: "[Placeholder: add whether meals are included.] Residents can use the shared kitchen with a gas stove.",
    },
    {
      q: "What are the visiting rules?",
      a: "[Placeholder: add visiting hours and guest policy.]",
    },
    {
      q: "What is the notice period?",
      a: "[Placeholder: add the notice period required before moving out.]",
    },
    {
      q: "Are there separate floors for boys and girls?",
      a: "[Placeholder: describe how accommodation for boys and girls is arranged.]",
    },
  ],
};

/* ---- Fixed business facts (change only if the facts change) ---- */

export const ADDRESS = {
  line1: "Vijay Nagari Annex, Waghbil,",
  line2: "Thane West",
  mapsLink:
    "https://www.google.com/maps/search/?api=1&query=Vijay+Nagari+Annex%2C+Waghbil%2C+Thane+West",
};

export const ROOMS = [
  { key: "double", name: "Double sharing", photoKey: "double" },
  { key: "triple", name: "Triple sharing", photoKey: "triple" },
];

export const ROOM_INCLUDES = [
  "Bed, mattress & pillow",
  "Cupboard & dressing table",
  "AC & Wi-Fi",
  "Geyser & water purifier",
  "Kitchen, washing machine, gym & pool",
];

// [label, icon name in components/Icon.jsx]
export const FACILITIES = [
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

export const NAV_LINKS = [
  ["rooms", "Rooms"],
  ["facilities", "Facilities"],
  ["gallery", "Gallery"],
  ["location", "Location"],
  ["faq", "FAQ"],
];
