# Space PG website

A room-listings website for Space PG, plus an admin panel for the team.

- **Visitors** browse rooms and filter by area, boys/girls, sharing, budget and availability. They open a room's page to see photos, amenities, location and beds left, then send an enquiry.
- **The team** signs in at **`/admin`** to add and edit properties and rooms, upload photos, update beds available, hide or show rooms, and handle enquiries. Changes appear on the site **immediately**, with no rebuild and no upload.
- **Every enquiry** is saved in the database and **emailed to the team**.

```
How it fits together

  Hostinger (public_html)            Supabase (free tier to start)
  ───────────────────────            ─────────────────────────────
  the website (static files)  ───▶   database: properties, rooms, enquiries
  /            listings              storage: room photos
  /room/:id    room page             auth: team logins
  /admin       admin panel           edge function: emails each enquiry (via Resend)
```

The website files only change when the **design or text** changes. Rooms, photos and prices live in the database.

---

## Folder map

```
src/config.js            brand, optional phone/WhatsApp/email, amenity list, FAQ
src/pages/Home.jsx       home page: search, listings + filters, how it works, FAQ, enquiry
src/pages/RoomPage.jsx   one room: gallery, details, map, enquiry form
src/pages/admin/         admin panel (Rooms, Properties, Enquiries)
src/components/          shared pieces (header/footer, room card, enquiry form, lightbox…)
src/lib/api.js           every database call (Supabase), plus demo mode
src/styles.css           all styling
supabase/schema.sql      database tables + security rules: run once in Supabase
supabase/functions/notify-enquiry/   emails each new enquiry
public/                  copied as-is: .htaccess, robots.txt, sitemap.xml, favicon
backups/                 earlier single-PG versions (not used)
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
npm run dev:demo   # try everything locally with sample data (no Supabase needed)
npm run dev        # local preview against your real Supabase (needs .env)
npm run build      # make the dist/ folder to upload
```

To recreate the venv on a new computer: `python -m venv .venv`, then `.venv/Scripts/python -m pip install nodeenv`, then `.venv/Scripts/nodeenv -p --prebuilt --node=24.16.0`.

**Demo mode** (`npm run dev:demo`) uses sample rooms marked **[Sample]**, stored only in your browser. Any email logs in to `/admin`. Never upload a demo build.

---

## 1. Set up Supabase (one time, ~15 minutes)

1. Create a free account at <https://supabase.com> and click **New project**. Pick the **Mumbai (ap-south-1)** region.
2. **Database:** open **SQL Editor › New query**, paste all of `supabase/schema.sql` and click **Run**. This creates the tables, the photo bucket, and the security rules: visitors can only *read published rooms* and *submit enquiries*; only admins can change anything.
3. **Turn off public sign-ups:** **Authentication › Sign In / Providers › Email**: disable **"Allow new users to sign up"**.
4. **Create your team login:** **Authentication › Users › Add user** (email + password, tick *Auto confirm*).
5. **Make that user an admin:** in the SQL Editor run
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@yourdomain.com';
   ```
6. **Connect the website:** copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from **Project Settings › API**. The anon key is designed to be public; the security rules protect the data. **Never** use the `service_role` key in `.env`.
7. Run `npm run build` and upload (section 3). Sign in at `yourdomain/admin`, add your first **property**, then add **rooms**.

### Add a team member later
Repeat steps 4 and 5 with their email. To remove someone, delete the user in **Authentication › Users**.

## 2. Email notifications for enquiries (one time)

Enquiries always appear in **/admin › Enquiries**. To also get an email for each one:

1. Create a free account at <https://resend.com> and **verify your domain** (they show the DNS records to add in Hostinger › Domains › DNS). Create an **API key**.
2. In Supabase, go to **Edge Functions › Deploy a new function › Via editor**, name it **`notify-enquiry`**, paste the contents of `supabase/functions/notify-enquiry/index.ts` and deploy. Then **turn off "Verify JWT"** for this function: the webhook below authenticates with its own secret instead.
3. **Edge Functions › Secrets:** add
   - `RESEND_API_KEY`: from Resend
   - `NOTIFY_EMAIL`: where enquiries should go
   - `FROM_EMAIL`: e.g. `Space PG <website@yourdomain.com>` (must be on your verified domain)
   - `WEBHOOK_SECRET`: any long random text
4. **Database › Webhooks › Create:** table `enquiries`, event **Insert**, type **Supabase Edge Function** → `notify-enquiry`, method POST. Add an HTTP header `x-webhook-secret` with the same value as `WEBHOOK_SECRET`.
5. Send a test enquiry from the site. The email's **Reply** goes straight to the visitor if they gave an email.

## 3. Build and upload to Hostinger

1. With the venv active and `.env` filled in, run **`npm run build`**.
2. In hPanel's **File Manager**, open **`public_html`**. Delete the old site files, including the old `assets/` folder.
3. Upload **everything inside `dist/`**: `index.html`, `assets/`, `.htaccess`, `favicon.svg`, `robots.txt`, `sitemap.xml`, `images/`. Turn on "show hidden files" to check that `.htaccess` is there; it makes links like `/room/…` and `/admin` work.
4. Turn on SSL (Security › SSL).

You only rebuild and upload when you change the code, `src/config.js` or the design. **Rooms, photos, prices and availability are managed in `/admin`.**

## 4. Day-to-day in the admin panel

- **Properties** are buildings or locations (name, area, address, map, shared amenities like gym or kitchen). The **Area** you type becomes an option in the site's area filter.
- **Rooms** belong to a property. Set sharing, boys/girls, rent, deposit, total and available beds, AC, in-room amenities, description and photos. Drag photos in; they're resized and converted to WebP automatically. The first photo is the cover.
- Use the **– / +** buttons in the rooms list to change **beds available** when someone moves in or out. Rooms with 0 beds show as **Full**, and visitors can hide them with the "Available only" switch.
- Use the **Live** switch to hide a room without deleting it.
- **Enquiries:** call or email the visitor, mark them *Contacted* or *Closed*, or export them to CSV.

## 5. Before going live, also edit

- `index.html`: replace `https://www.example.com/` with your domain (canonical link, Open Graph tags and structured data). The text there is what Google and WhatsApp/Facebook previews show.
- `public/robots.txt` and `public/sitemap.xml`: the same domain.
- `public/images/og-image.jpg`: already made from your triple-room photo; replace it if you prefer another.
- `src/config.js`: replace the FAQ placeholders. Optionally add phone numbers, a WhatsApp number or a contact email (each is hidden while empty).

## 6. Property photos and background images

- **Gallery photos** (home page "A look inside", and the hero collage until rooms have their own photos): the originals are in `images/`. To add one, copy the `.jpg` into `images/`, add it to `PROPERTY_PHOTOS` in `scripts/optimize_images.py` **and** in `src/config.js` (with a caption), then run `.venv/Scripts/python scripts/optimize_images.py` (needs `pip install pillow` inside the venv) and rebuild. The first photo in the list is the big tile.
- **Background images** (hero, "home away from home" band, enquiry section) are free Unsplash photos stored in `public/images/stock/`. They sit behind a colour wash and show a building, people and a desk, never a room, so visitors aren't misled about what your rooms look like.
- Room photos for each listing are still uploaded in `/admin`.

## Notes and limits

- **Security:** all permissions are enforced by the database, not just the website. See `supabase/schema.sql`. They were tested on Postgres: anonymous visitors and logged-in non-admins cannot edit rooms, read enquiries, or upload photos.
- **Spam:** the enquiry form has a hidden honeypot field and database checks (valid phone, length limits), but no CAPTCHA. If bots become a problem, add Cloudflare Turnstile.
- **SEO:** room pages are built in the browser. Google can index them, but link previews on WhatsApp/Facebook show the site-wide title and image, not each room's.
- **Free tier limits** (Supabase: 500 MB database, 1 GB file storage) are plenty for hundreds of rooms with photos. A free project **pauses after 7 days without visits**; normal site traffic prevents that, or upgrade when you launch.
