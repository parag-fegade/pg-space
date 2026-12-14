# PG Website: Waghbil, Thane West

A one-page website for the PG. It's plain HTML, CSS and JavaScript, so there is no build step and no server code. You upload the files and the site is live.

```
index.html      the page (text, sections, SEO tags)
styles.css      design and layout
main.js         settings (CONFIG) + behaviour (menu, gallery, WhatsApp form)
favicon.svg     browser tab icon
robots.txt      instructions for search engines
sitemap.xml     page list for search engines
images/         your photos go here
```

---

## 1. Edit your details (the CONFIG object)

Open **main.js**. All the details you need to change are in the `CONFIG` object at the top of the file:

```js
const CONFIG = {
  pgName: "PG Name",                 // your PG's name
  whatsappNumber: "91XXXXXXXXXX",    // 91 + 10-digit mobile, digits only, e.g. "919876543210"
  rent: { double: null, triple: null },   // e.g. double: 9000, triple: 7000
  deposit: null,                     // e.g. 10000
  mapEmbedUrl: "https://www.google.com/maps?q=...&output=embed",
  photos: { hero: "hero.webp", double: "room-double.webp", ... }
};
```

- **Rent and deposit:** enter plain numbers without ₹ or commas, for example `9000`. The site shows them as `₹9,000`. While a value is `null`, the site shows `₹____`.
- **WhatsApp number:** every WhatsApp button and the enquiry form send messages to this number. To test it, open the site and tap a WhatsApp button.
- **Google Map:** in Google Maps, search for your PG and open **Share › Embed a map**. Copy only the `https://...` link inside `src="..."` and paste it into `mapEmbedUrl`. Until you do, the map shows the area by address.

### Also update index.html (for Google and link previews)

Google, WhatsApp and Facebook read the page title and preview details straight from `index.html` and ignore changes made by JavaScript. Open `index.html` and replace:

- every **`PG Name`** with your PG's name (title, Open Graph tags and the JSON-LD block near the top).
- every **`https://www.example.com/`** with your real domain.

Make the same domain change in **robots.txt** and **sitemap.xml**.

### FAQ answers

The FAQ is in `index.html` under the `8. FAQ` comment. Replace each `[Placeholder: ...]` answer with your actual policy. The rent and deposit answer fills itself in from `CONFIG`.

---

## 2. Replace the photos

1. Name your photos to match the list in `images/PUT-PHOTOS-HERE.txt`: `hero.webp`, `room-double.webp`, `room-triple.webp`, `gallery-kitchen.webp` and so on.
2. **Convert them to WebP and resize them** to keep the site fast. Use about 1600px wide for the hero photo and about 1200px for the rest. A free tool such as <https://squoosh.app> does this; aim for under 200 KB per photo.
3. Upload them into the `images/` folder.

Any photo that hasn't been uploaded yet is shown as a labelled placeholder, so the site never looks broken.

**To use other filenames, or to add or remove gallery photos**, edit `CONFIG.photos` in `main.js`. Each gallery item is `{ file: "name.webp", caption: "Kitchen" }`, and the carousel and its dots update automatically.

**Link-preview image:** add `images/og-image.jpg` (1200 × 630 px). WhatsApp and Facebook show it when someone shares your link.

---

## 3. Upload to Hostinger

1. Log in to **hPanel** and open **Websites › Manage** for your domain.
2. Open **Files › File Manager** and go into the **`public_html`** folder.
3. Delete Hostinger's placeholder `default.php` or `index.php` if there is one. It can take priority over your `index.html`.
4. Click **Upload** and upload `index.html`, `styles.css`, `main.js`, `favicon.svg`, `robots.txt`, `sitemap.xml` and the `images` folder. You can also zip everything, upload the zip, then right-click it and choose **Extract**.
5. Check that `index.html` sits directly inside `public_html` and not in a subfolder.
6. Open your domain in a browser. In hPanel, turn on **SSL** (Security › SSL) so the site loads over `https://`.

To update the site later, edit the file and upload it again. It replaces the old one.

**Optional:** submit `https://yourdomain/sitemap.xml` in Google Search Console so Google indexes the page sooner.

---

## Notes

- **No backend.** The enquiry form checks the fields, then opens WhatsApp with a ready-to-send message. Nothing is stored on the website.
- **Accessibility:** inputs have labels, keyboard focus is visible, tap targets are at least 44px, colours meet WCAG AA contrast, and animations turn off for visitors who ask their device to reduce motion.
- **Performance:** below-the-fold images and the map load lazily, and fonts load without blocking the page. Lighthouse scores are best once real, compressed WebP photos are uploaded. Missing photos show up as 404 errors in the browser console and lower the "Best Practices" score.
- **Preview locally:** double-click `index.html`, or run `python -m http.server` in this folder and open <http://localhost:8000>.
