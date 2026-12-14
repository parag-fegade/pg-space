Room photos for listings are uploaded from the admin panel (/admin) and stored in Supabase.

This folder holds fixed site images, made by scripts/optimize_images.py:
  pg/       real photos of the property (home page "A look inside" gallery + hero collage).
            Originals are in images/ at the project root. To add one: put the .jpg in images/,
            add it to PROPERTY_PHOTOS in the script AND in src/config.js, run the script, rebuild.
  stock/    Unsplash background photos (free licence, no attribution needed). Only used as
            backgrounds behind a colour wash: they never show rooms, so they can't mislead visitors.
  og-image.jpg  1200x630 preview shown when the site link is shared on WhatsApp/Facebook.
