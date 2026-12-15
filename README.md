# Space PG website

A room-listings website for Space PG. There is **no database and no server code**: it is a static site that you build and upload to Hostinger.

- **Visitors** browse rooms and filter by area, boys/girls, sharing, budget and availability. Each room has its own page with photos, amenities, location and an enquiry form.
- **Rooms** are listed in one file, **`src/rooms.js`**. To add or change a room, edit that file, rebuild and upload (section 3).
- **Enquiries** are emailed to you by **[Web3Forms](https://web3forms.com)** (free), straight from the visitor's browser.

---

## Folder map

```
src/rooms.js             THE ROOMS: properties and rooms shown on the site
src/config.js            brand, Web3Forms key, optional phone/WhatsApp/email, amenities, gallery photos, FAQ
images/                  original photos (.jpg); converted by scripts/optimize_images.py
public/images/pg/        converted photos used by the site (don't edit by hand)
public/images/stock/     background photos (Unsplash)
src/pages/Home.jsx       home page: search, listings + filters, gallery, how it works, FAQ, enquiry
src/pages/RoomPage.jsx   one room: photos, details, map, enquiry form
src/components/          shared pieces (header/footer, room card, enquiry form, lightbox…)
src/lib/api.js           reads rooms.js and sends enquiries to Web3Forms
src/styles.css           all styling
public/                  copied as-is: .htaccess, robots.txt, sitemap.xml, favicon, images
backups/                 earlier versions (not used)
.venv/                   the virtual environment (Python venv with Node.js inside)
```

---

## 0. Virtual environment (every time)

Node.js for this project lives **inside `.venv`**, so nothing is installed system-wide. Activate it first:

| Terminal | Command |
|---|---|
| PowerShell | `.venv\Scripts\Activate.ps1` |
| Git Bash | `source .venv/Scripts/activate` |
| macOS/Linux | `source .venv/bin/activate` |

`node -v` should print `v24.16.0`. Then:

```bash
npm install        # first time only
npm run dev        # local preview at http://localhost:5173
npm run build      # make the dist/ folder to upload
```

To recreate the venv on a new computer: `python -m venv .venv`, then `.venv/Scripts/python -m pip install nodeenv pillow`, then `.venv/Scripts/nodeenv -p --prebuilt --node=24.16.0`.

---

## 1. Enquiry emails (one time, 2 minutes)

1. Go to <https://web3forms.com>, enter the email address that should receive enquiries, and copy the **access key** they email you.
2. Paste it into `src/config.js` → `web3formsKey: "..."`. The key is meant to be public: it can only send email to you.
3. Rebuild and upload. Send a test enquiry from the live site. If the visitor gave an email, **Reply** in your inbox goes straight to them.

Until the key is added, the form shows an error on the live site. In `npm run dev` it pretends to send and prints the enquiry in the browser console.

## 2. Adding or changing a room

1. **Photos:** copy the room's photos into `images/` with clear names, e.g. `room-204-1.jpg`, `room-204-2.jpg`. Then run
   ```bash
   .venv/Scripts/python scripts/optimize_images.py
   ```
   This makes small WebP versions in `public/images/pg/`. A photo's name on the site is its file name in lowercase with dashes, without `.jpg`: `room-204-1`.
2. **Details:** open `src/rooms.js`, copy the example block at the bottom of `ROOMS`, and fill it in: `id` (unique, used in the web address), `title`, `sharing`, `gender` (`"boys"`, `"girls"` or `"any"`), `rent`, `deposit`, `total_beds`, `available_beds`, `ac`, `description`, `photos`.
   - `rent: null` shows **On enquiry**.
   - `available_beds: 0` shows **Full**; `null` hides the "beds left" badge.
   - `show: false` hides a room without deleting it.
   - A new building goes in `PROPERTIES` at the top of the file (name, area, address, Google Maps embed link, shared amenities). Its **area** becomes an option in the area filter.
3. Check it with `npm run dev`, then build and upload (section 3).

**Gallery photos** on the home page ("A look inside") are listed in `PROPERTY_PHOTOS` in `src/config.js`, by the same photo names, with a caption. The first one is the big tile.

## 3. Build and upload to Hostinger

1. With the venv active, run **`npm run build`**.
2. In hPanel's **File Manager**, open **`public_html`**. Delete the old site files, including the old `assets/` folder.
3. Upload **everything inside `dist/`**: `index.html`, `assets/`, `.htaccess`, `favicon.svg`, `robots.txt`, `sitemap.xml`, `images/`. Turn on "show hidden files" to check that `.htaccess` is there; it makes links like `/room/…` work.
4. Turn on SSL (Security › SSL).

Then commit your changes to GitHub: `git add -A`, `git commit -m "Add room 204"`, `git push`.

## 4. Before going live, also edit

- `src/rooms.js`: the two starting rooms have **TODO** notes: fill in rent, deposit, boys/girls and beds available.
- `src/config.js`: add the Web3Forms key, replace the FAQ placeholders, and optionally add phone numbers, a WhatsApp number or a contact email (each is hidden while empty).
- `index.html`: replace `https://www.example.com/` with your domain (canonical link, Open Graph tags and structured data).
- `public/robots.txt` and `public/sitemap.xml`: the same domain.
- `public/images/og-image.jpg`: the link-preview image, made from `images/triple-room-1.jpg` (change `OG_SOURCE` in the script to use another).

## Background images

The hero, the "home away from home" band and the enquiry section use free Unsplash photos stored in `public/images/stock/`. They sit behind a colour wash and show a building, people and a desk, never a room, so visitors aren't misled about what your rooms look like.

## Notes and limits

- **Spam:** the form has a hidden honeypot field and checks the phone number, but no CAPTCHA. Web3Forms also filters spam; if bots become a problem, turn on their hCaptcha option.
- **Web3Forms free plan** has a monthly submission limit (see their pricing page); enquiries are not stored anywhere else, so keep the emails.
- **SEO:** room pages are built in the browser. Google can index them, but link previews on WhatsApp/Facebook show the site-wide title and image, not each room's.
