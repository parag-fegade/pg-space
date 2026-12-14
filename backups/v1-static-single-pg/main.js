/* =========================================================================
   PG website: main script
   -------------------------------------------------------------------------
   EDIT THE CONFIG OBJECT BELOW to set your PG name, WhatsApp number, rents,
   deposit, map and photos. You shouldn't need to change anything else in this file.
   ========================================================================= */

const CONFIG = {
  // Your PG's name, shown in the header, footer and WhatsApp messages.
  pgName: "PG Name",

  // WhatsApp number with country code, digits only: 91 followed by the 10-digit mobile number.
  // Example: "919876543210"
  whatsappNumber: "91XXXXXXXXXX",

  // Monthly rent per bed, as numbers (e.g. 9000). Leave as null to show "₹____".
  rent: {
    double: null,
    triple: null,
  },

  // Security deposit as a number (e.g. 10000), or null to show "₹____".
  deposit: null,

  // Google Maps embed URL. To get the official one: Google Maps > search your PG >
  // Share > Embed a map > copy only the https://... part inside src="...".
  // The default below shows the area by address.
  mapEmbedUrl: "https://www.google.com/maps?q=Vijay+Nagari+Annex,+Waghbil,+Thane+West&output=embed",

  // Photo filenames inside the /images folder (WebP recommended).
  // Until a file is uploaded, a labelled placeholder is shown in its place.
  photos: {
    hero: "hero.webp",
    double: "room-double.webp",
    triple: "room-triple.webp",
    // Gallery carousel: add, remove or reorder items freely.
    gallery: [
      { file: "gallery-room-1.webp",  caption: "Rooms" },
      { file: "gallery-room-2.webp",  caption: "Rooms" },
      { file: "gallery-kitchen.webp", caption: "Kitchen" },
      { file: "gallery-gym.webp",     caption: "Gym" },
      { file: "gallery-pool.webp",    caption: "Swimming pool" },
      { file: "gallery-building.webp", caption: "Building" },
    ],
  },
};

/* ========================================================================= */
/* Nothing below needs editing.                                              */
/* ========================================================================= */

(function () {
  "use strict";

  const IMG_DIR = "images/";
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /** Format a number as Indian rupees, e.g. 12000 → "₹12,000". Falls back to a blank. */
  function rupees(value) {
    if (typeof value !== "number" || !isFinite(value)) return "₹____";
    return "₹" + value.toLocaleString("en-IN");
  }

  /** Build a wa.me link with a pre-filled message. */
  function waLink(message) {
    const number = String(CONFIG.whatsappNumber).replace(/\D/g, "");
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
  }

  /** Open WhatsApp in a new tab, falling back to the same tab if pop-ups are blocked. */
  function openWhatsApp(message) {
    const url = waLink(message);
    // Note: passing "noopener" as a window feature makes window.open() always return
    // null, so we clear opener manually instead to keep the pop-up-blocked check reliable.
    const win = window.open(url, "_blank");
    if (win) win.opener = null;
    else window.location.href = url;
  }

  /* ---------- 1. Fill in text from CONFIG ---------- */
  function applyConfig() {
    $$('[data-config="pgName"]').forEach((el) => { el.textContent = CONFIG.pgName; });
    $$('[data-config="deposit"]').forEach((el) => { el.textContent = rupees(CONFIG.deposit); });
    $$("[data-rent]").forEach((el) => { el.textContent = rupees(CONFIG.rent[el.dataset.rent]); });

    // Keep the browser tab title in sync (search engines read the title in index.html).
    document.title = "PG in Waghbil, Thane West for Boys & Girls | " + CONFIG.pgName;

    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------- 2. Photos: swap in configured filenames, show placeholder if missing ---------- */
  function markMissing(img) { img.parentNode.classList.add("is-missing"); }

  function applyPhotos() {
    $$("img[data-photo]").forEach((img) => {
      const file = CONFIG.photos[img.dataset.photo];
      if (!file) return markMissing(img);
      const wanted = IMG_DIR + file;
      if (img.getAttribute("src") !== wanted) {
        img.parentNode.classList.remove("is-missing");
        img.setAttribute("src", wanted);
      }
      // Catch images that already failed before this script ran
      if (img.complete && img.naturalWidth === 0) markMissing(img);
    });
  }

  /* ---------- 3. WhatsApp buttons ---------- */
  function setupWhatsAppLinks() {
    $$("[data-wa]").forEach((a) => {
      const room = a.dataset.waRoom;
      const msg = room
        ? "Hi " + CONFIG.pgName + ", I'm interested in a " + room + " bed at your PG in Waghbil, Thane West. Please share availability and details."
        : "Hi " + CONFIG.pgName + ", I'd like to know more about your PG in Waghbil, Thane West. Please share availability and details.";
      a.href = waLink(msg);
    });
  }

  /* ---------- 4. Sticky header + mobile menu ---------- */
  function setupNav() {
    const header = $(".site-header");
    const toggle = $(".nav-toggle");
    const nav = $("#site-nav");

    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
    }
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    $$("a", nav).forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("is-open") && !header.contains(e.target)) setOpen(false);
    });
  }

  /* ---------- 5. Gallery carousel ---------- */
  function setupGallery() {
    const track = $("#gallery-track");
    const dotsWrap = $("#gallery-dots");
    if (!track) return;

    const items = CONFIG.photos.gallery || [];
    items.forEach((item, i) => {
      const li = document.createElement("li");
      li.className = "carousel-slide";
      li.setAttribute("aria-roledescription", "slide");
      li.setAttribute("aria-label", (i + 1) + " of " + items.length);
      li.innerHTML =
        '<figure style="margin:0">' +
          '<div class="photo"></div>' +
          "<figcaption></figcaption>" +
        "</figure>";
      const photo = $(".photo", li);
      photo.dataset.label = "Photo: " + item.caption;
      const img = new Image();
      img.loading = "lazy";
      img.decoding = "async";
      img.width = 800; img.height = 600;
      img.alt = item.caption + " at " + CONFIG.pgName;
      img.addEventListener("error", () => markMissing(img));
      img.src = IMG_DIR + item.file;
      photo.appendChild(img);
      $("figcaption", li).textContent = item.caption;
      track.appendChild(li);

      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", "Go to photo " + (i + 1) + ": " + item.caption);
      dot.addEventListener("click", () => scrollToSlide(i));
      dotsWrap.appendChild(dot);
    });

    const slides = $$(".carousel-slide", track);
    const dots = $$(".carousel-dot", dotsWrap);
    const prev = $('.carousel-btn[data-dir="-1"]');
    const next = $('.carousel-btn[data-dir="1"]');

    function scrollToSlide(i) {
      const s = slides[Math.max(0, Math.min(slides.length - 1, i))];
      if (s) track.scrollTo({ left: s.offsetLeft - track.offsetLeft, behavior: reducedMotion() ? "auto" : "smooth" });
    }

    // Index of the slide nearest the left edge of the track
    function currentIndex() {
      let best = 0, bestDist = Infinity;
      slides.forEach((s, i) => {
        const d = Math.abs(s.offsetLeft - track.offsetLeft - track.scrollLeft);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    }

    function update() {
      const idx = currentIndex();
      dots.forEach((d, i) => d.setAttribute("aria-current", i === idx ? "true" : "false"));
      const maxScroll = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= maxScroll;
    }

    prev.addEventListener("click", () => scrollToSlide(currentIndex() - 1));
    next.addEventListener("click", () => scrollToSlide(currentIndex() + 1));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); scrollToSlide(currentIndex() - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); scrollToSlide(currentIndex() + 1); }
    });

    let ticking = false;
    track.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { update(); ticking = false; });
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- 6. Map ---------- */
  function setupMap() {
    const frame = $("#map-frame");
    if (frame && CONFIG.mapEmbedUrl) frame.src = CONFIG.mapEmbedUrl;
  }

  /* ---------- 7. Enquiry form → WhatsApp ---------- */
  function setupForm() {
    const form = $("#enquiry-form");
    if (!form) return;
    const dateInput = $("#f-date");

    // Earliest move-in date allowed: today (local time)
    const todayISO = () => {
      const d = new Date();
      d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
      return d.toISOString().slice(0, 10);
    };
    dateInput.min = todayISO();

    function radioValue(name) {
      const checked = form.querySelector('input[name="' + name + '"]:checked');
      return checked ? checked.value : "";
    }

    function setError(name, message) {
      const err = $("#err-" + name);
      if (err) err.textContent = message || "";
      const field = form.elements[name];
      // Text inputs vs. radio groups
      if (field && field.tagName) {
        field.setAttribute("aria-invalid", message ? "true" : "false");
      } else if (field && field.length) {
        const fs = field[0].closest("fieldset");
        if (fs) fs.classList.toggle("has-error", !!message);
        Array.from(field).forEach((r) => r.setAttribute("aria-invalid", message ? "true" : "false"));
      }
    }

    function validate() {
      const data = {
        name: form.elements.name.value.trim(),
        gender: radioValue("gender"),
        room: radioValue("room"),
        date: dateInput.value,
        occupation: radioValue("occupation"),
        message: form.elements.message.value.trim(),
      };
      const errors = {};
      if (data.name.length < 2) errors.name = "Please enter your name.";
      if (!data.gender) errors.gender = "Please choose Boy or Girl.";
      if (!data.room) errors.room = "Please choose a room type.";
      if (!data.date) errors.date = "Please choose a move-in date.";
      else if (data.date < todayISO()) errors.date = "Move-in date can't be in the past.";
      if (!data.occupation) errors.occupation = "Please choose Student or Working.";

      ["name", "gender", "room", "date", "occupation"].forEach((k) => setError(k, errors[k]));
      return { data, errors };
    }

    function formatDate(iso) {
      const [y, m, d] = iso.split("-").map(Number);
      return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    }

    function buildMessage(d) {
      const lines = [
        "Hi " + CONFIG.pgName + ", I'd like to enquire about a PG bed.",
        "",
        "*Name:* " + d.name,
        "*Gender:* " + d.gender,
        "*Room type:* " + d.room,
        "*Move-in date:* " + formatDate(d.date),
        "*Occupation:* " + d.occupation,
      ];
      if (d.message) lines.push("*Message:* " + d.message);
      return lines.join("\n");
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { data, errors } = validate();
      const firstError = Object.keys(errors)[0];
      if (firstError) {
        const el = form.elements[firstError];
        (el.tagName ? el : el[0]).focus();
        return;
      }
      openWhatsApp(buildMessage(data));
    });

    // Clear a field's error as soon as the user fixes it
    form.addEventListener("change", (e) => {
      const name = e.target.name;
      if (name && $("#err-" + name) && $("#err-" + name).textContent) setError(name, "");
    });
    form.elements.name.addEventListener("input", () => {
      if (form.elements.name.value.trim().length >= 2) setError("name", "");
    });
  }

  /* ---------- 8. Scroll-reveal animations ---------- */
  function reducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function setupReveal() {
    const els = $$(".reveal");
    if (reducedMotion() || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Init ---------- */
  applyConfig();
  applyPhotos();
  setupWhatsAppLinks();
  setupNav();
  setupGallery();   // must run before setupReveal (gallery is inside a .reveal block)
  setupMap();
  setupForm();
  setupReveal();
})();
