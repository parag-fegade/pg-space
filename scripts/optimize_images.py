"""Turn the original photos into small, fast WebP files for the website.

    .venv/Scripts/python scripts/optimize_images.py

- Every .jpg/.jpeg/.png/.webp in images/ becomes
  public/images/pg/<name>-800.webp and <name>-1600.webp,
  where <name> is the file name in lowercase with dashes
  (images/Room 204 A.jpg -> "room-204-a"). Use that name in src/rooms.js
  (room photos) or PROPERTY_PHOTOS in src/config.js (home page gallery).
  Photos already converted are skipped, so it's quick to re-run.
- Stock background photos (Unsplash licence: free, no attribution required)
  are downloaded once into public/images/stock/.
- public/images/og-image.jpg (link preview for WhatsApp/Facebook) is made from OG_SOURCE.

Needs Pillow inside the venv:  .venv/Scripts/python -m pip install pillow
"""
import re
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "images"
OUT = ROOT / "public" / "images"
OG_SOURCE = "triple-room-1.jpg"

# web name -> Unsplash photo id
STOCK = {
    "hero-building": "1460317442991-0ec209397118",
    "friends-laptops": "1522202176988-66273c2fd55f",
    "desk-laptops": "1519389950473-47ba0277781c",
}


def slug(stem):
    return re.sub(r"[^a-z0-9]+", "-", stem.lower()).strip("-")


def save_webp(img, path, width, quality=80):
    img = img.copy()
    if img.width > width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    img.save(path, "WEBP", quality=quality, method=6)
    print(f"  {path.relative_to(ROOT)}  {img.width}x{img.height}  {path.stat().st_size // 1024} KB")


def main():
    (OUT / "pg").mkdir(parents=True, exist_ok=True)
    (OUT / "stock").mkdir(parents=True, exist_ok=True)

    print("Photos in images/")
    for file in sorted(SRC.iterdir()):
        if file.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
            continue
        name = slug(file.stem)
        targets = [OUT / "pg" / f"{name}-{w}.webp" for w in (800, 1600)]
        if all(t.exists() and t.stat().st_mtime >= file.stat().st_mtime for t in targets):
            print(f"  {name}: up to date")
            continue
        img = ImageOps.exif_transpose(Image.open(file)).convert("RGB")
        for w, t in zip((800, 1600), targets):
            save_webp(img, t, w)

    og_src = SRC / OG_SOURCE
    if og_src.exists():
        og = ImageOps.fit(ImageOps.exif_transpose(Image.open(og_src)).convert("RGB"), (1200, 630), Image.LANCZOS)
        og.save(OUT / "og-image.jpg", "JPEG", quality=82, optimize=True, progressive=True)
        print("Link preview: public/images/og-image.jpg")

    print("Stock photos")
    for name, pid in STOCK.items():
        targets = [OUT / "stock" / f"{name}-{w}.webp" for w in (960, 1920)]
        if all(t.exists() for t in targets):
            print(f"  {name}: already downloaded")
            continue
        url = f"https://images.unsplash.com/photo-{pid}?w=2000&q=85&fm=jpg"
        img = Image.open(BytesIO(urlopen(url, timeout=60).read())).convert("RGB")
        for w, t in zip((960, 1920), targets):
            save_webp(img, t, w, quality=72)


if __name__ == "__main__":
    main()
