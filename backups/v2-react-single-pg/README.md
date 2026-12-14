# PG Website: Waghbil, Thane West (React version)

A one-page website for the PG, built with **React + Vite**. Running `npm run build` turns it into plain static files in a `dist/` folder, which you upload to Hostinger. There is no server code.

```
src/config.js        ← YOUR SETTINGS: name, WhatsApp number, rent, deposit, map, photos, FAQ
src/App.jsx          page layout (which sections appear, in what order)
src/components/      one file per part of the page (Header, Gallery, EnquiryForm, Faq, ...)
src/styles.css       design and layout
index.html           SEO tags: page title, description, link previews, Google structured data
public/              copied into the build as-is: images/, favicon, robots.txt, sitemap.xml, .htaccess
legacy-static/       the earlier no-React version (kept as a backup; not used)
.venv/               the virtual environment (Python venv with its own Node.js inside)
```

## What's new in the React version

- **Live message preview:** as visitors fill in the enquiry form, they see exactly what will be sent on WhatsApp.
- **Saved draft:** a half-filled form is kept in the visitor's browser if they leave and come back.
- **"Fill enquiry form" on room cards:** scrolls to the form with that room already selected.
- **Progress bar and inline checks:** each field is checked as it's filled; errors show next to the field.
- **Gallery filters and full-screen viewer:** filter by Rooms, Kitchen, Gym and so on; tap a photo to open it full screen, then swipe or use arrow keys, and press Escape to close.
- **Smooth FAQ accordion** (one answer open at a time) and **menu highlighting** of the section you're in.

---

## 0. One-time setup: the virtual environment

The project's Node.js is installed **inside `.venv`**, so it doesn't depend on, or change, anything installed system-wide. It is a Python venv with Node added by [`nodeenv`](https://github.com/ekalinin/nodeenv).

If `.venv` already exists (it does on the computer this was built on), skip to *Every time*. To recreate it on a new computer (needs Python 3):

```bash
python -m venv .venv
.venv/Scripts/python -m pip install nodeenv          # macOS/Linux: .venv/bin/python
.venv/Scripts/nodeenv -p --prebuilt --node=24.16.0   # installs Node into .venv
```

**Every time**, activate the venv first, then use npm as normal:

| Terminal | Activate command |
|---|---|
| PowerShell | `.venv\Scripts\Activate.ps1` |
| Command Prompt | `.venv\Scripts\activate.bat` |
| Git Bash | `source .venv/Scripts/activate` |
| macOS/Linux | `source .venv/bin/activate` |

Run `node -v` to check: it should print `v24.16.0`. Then:

```bash
npm install        # first time only: installs React and Vite into node_modules/
npm run dev        # live preview at http://localhost:5173 (updates as you edit)
npm run build      # creates the dist/ folder to upload
npm run preview    # check the built site at http://localhost:4173
```

Type `deactivate` to leave the venv.

---

## 1. Edit your details: `src/config.js`

```js
pgName: "PG Name",
whatsappNumber: "91XXXXXXXXXX",          // 91 + 10-digit mobile, digits only
rent: { double: null, triple: null },    // e.g. double: 9000 → shows "₹9,000"
deposit: null,                           // e.g. 10000
mapEmbedUrl: "...",                      // Google Maps › Share › Embed a map › copy the src link
photos: { ... },                         // filenames in public/images
faq: [ ... ],                            // replace each [Placeholder: ...] answer
```

- Enter numbers without ₹ or commas. While a value is `null`, the site shows `₹____`.
- In FAQ answers, `{double}`, `{triple}` and `{deposit}` are replaced with the amounts above.

**Also update `index.html`.** Google, WhatsApp and Facebook read the page title and preview details straight from that file, not from React. Replace every `PG Name` and `https://www.example.com/` there, and the domain in `public/robots.txt` and `public/sitemap.xml`.

## 2. Replace the photos

1. Put photos in **`public/images/`** using the names listed in `public/images/PUT-PHOTOS-HERE.txt`, or change the names in `CONFIG.photos`.
2. Convert them to **WebP** and resize them (about 1600px wide for the hero photo, 1200px for the rest; <https://squoosh.app> is free). Aim for under 200 KB each.
3. Add `public/images/og-image.jpg` (1200 × 630) for link previews.
4. Add, remove or reorder gallery photos in `CONFIG.photos.gallery`. Items with the same `caption` share one filter button.

Any photo that hasn't been added yet shows a labelled placeholder.

## 3. Build and upload to Hostinger

1. With the venv active, run **`npm run build`**.
2. In Hostinger **hPanel › Websites › Manage › Files › File Manager**, open **`public_html`**.
3. Delete Hostinger's placeholder `default.php` or `index.php` if there is one, and the old site files if you're replacing them.
4. Upload **the contents of `dist/`**: `index.html`, the `assets/` and `images/` folders, `favicon.svg`, `robots.txt`, `sitemap.xml` and `.htaccess`. Don't upload the `dist` folder itself, `src/`, `node_modules/` or `.venv/`.
   *Tip:* zip the contents of `dist/`, upload the zip, then right-click it and choose **Extract**. In File Manager settings, turn on "show hidden files" to confirm `.htaccess` was uploaded. It turns on compression and caching for speed.
5. Turn on **SSL** in hPanel (Security › SSL) and open your domain to check.

To update the site later: edit, run `npm run build`, and upload the new `dist/` contents again. The JS and CSS filenames change on every build, so delete the old `assets/` folder first.

---

## Notes

- **No backend.** The form opens WhatsApp with a ready message; nothing is sent to or stored on a server. The draft lives only in the visitor's own browser.
- **Accessibility:** labelled inputs, visible keyboard focus, 44px+ tap targets, WCAG AA contrast, a keyboard-usable gallery viewer, and animations off for visitors who ask their device to reduce motion.
- **Performance:** React adds about 78 KB (gzipped) of JavaScript, and the page appears once it has loaded. Images and the map load lazily. Upload compressed WebP photos to keep Lighthouse scores high.
