/* =========================================================================
   ROOMS: the listings shown on the website. Edit this file to add, change
   or remove rooms, then rebuild and upload (see README, "Adding a room").

   Photos: put the original .jpg in images/ at the project root, run
     .venv/Scripts/python scripts/optimize_images.py
   and list the photo here by its file name without the extension
   (images/double-room-1.jpg  ->  "double-room-1"). First photo = cover.

   Leave a value as null when you don't want to show it yet:
     rent / deposit: null      -> shows "On enquiry"
     available_beds: null      -> no "beds left" badge; room counts as open
     available_beds: 0         -> shows "Full" (hidden when "Available only" is on)
   ========================================================================= */

/* ---------- Properties (buildings) ---------- */
const PROPERTIES = {
  waghbil: {
    name: "Space PG Waghbil",
    area: "Waghbil, Thane West",
    address: "B19/44, Vijay Nagri Annex, Waghbil Naka, Ghodbunder Road, Thane West, Maharashtra 400615",
    map_url: "https://www.google.com/maps?q=Vijay+Nagari+Annex,+Waghbil,+Thane+West&output=embed",
    // Facilities for everyone in the building (shown on every room page of this property)
    amenities: ["Water purifier", "Geyser", "Wi-Fi", "Washing machine", "Kitchen", "Gas stove", "Gym", "Swimming pool"],
  },
};

/* Things inside every room (a room can override with its own `amenities`). */
const IN_ROOM = ["Bed", "Mattress", "Pillow", "Cupboard", "Dressing table"];

/* ---------- Rooms (newest first) ----------
   id:       short unique name used in the web address (/room/<id>): lowercase, dashes, never reuse
   property: a key from PROPERTIES above
   gender:   "boys" | "girls" | "any"
   sharing:  beds in the room (2 = double, 3 = triple)
   show:     false hides the room without deleting it                                          */
const ROOMS = [
  {
    id: "waghbil-double-sharing",
    property: "waghbil",
    title: "Double sharing room",
    sharing: 2,
    gender: "any",          // TODO: set "boys" or "girls" if this room is for one only
    rent: null,             // TODO: monthly rent per bed in ₹, e.g. 9000
    deposit: null,          // TODO: e.g. 9000
    total_beds: 2,
    available_beds: null,   // TODO: beds free right now
    ac: true,
    description: "",
    photos: ["double-room-1", "double-room-2"],
    show: true,
  },
  {
    id: "waghbil-triple-sharing",
    property: "waghbil",
    title: "Triple sharing room",
    sharing: 3,
    gender: "any",          // TODO
    rent: null,             // TODO
    deposit: null,          // TODO
    total_beds: 3,
    available_beds: null,   // TODO
    ac: true,
    description: "",
    photos: ["triple-room-1", "triple-room-2"],
    show: true,
  },

  /* Copy this block to add a room:
  {
    id: "waghbil-room-204",
    property: "waghbil",
    title: "Triple sharing room, 2nd floor",
    sharing: 3,
    gender: "girls",
    rent: 7500,
    deposit: 7500,
    total_beds: 3,
    available_beds: 1,
    ac: true,
    description: "Corner room with a large window.",
    photos: ["room-204-1", "room-204-2"],
    show: true,
  },
  */
];

/** Published rooms with their property attached. */
export const LISTINGS = ROOMS.filter((r) => r.show !== false).map((r) => ({
  amenities: IN_ROOM,
  ...r,
  property_id: r.property,
  property: { id: r.property, ...PROPERTIES[r.property] },
}));
