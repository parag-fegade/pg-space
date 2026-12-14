"""Turn the original photos into small, fast WebP files for the website.

    .venv/Scripts/python scripts/optimize_images.py

- Your own photos:  images/<file>.jpg  ->  public/images/pg/<name>-800.webp and -1600.webp
  Add a line to PROPERTY_PHOTOS below for each new photo, then add it to
  PROPERTY_PHOTOS in src/config.js so it shows on the site.
- Stock photos (Unsplash licence: free to use, no attribution required) are
  downloaded once into public/images/stock/.
- Also writes public/images/og-image.jpg (the link preview for WhatsApp/Facebook).
"""
from pathlib import Path
from urllib.request import urlopen
from io import BytesIO
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "images"
OUT = ROOT / "public" / "images"

# original file in images/  ->  web name
PROPERTY_PHOTOS = {
    "unnamed.jpg": "double-room-1",
    "unnamed (1).jpg": "double-room-2",
    "unnamed (3).jpg": "triple-room-1",
    "unnamed (4).jpg": "triple-room-2",
    "unnamed (2).jpg": "kitchen",
}
OG_SOURCE = "unnamed (3).jpg"

# web name -> Unsplash photo id
STOCK = {
    "hero-building": "1460317442991-0ec209397118",
    "friends-laptops": "1522202176988-66273c2fd55f",
    "desk-laptops": "1519389950473-47ba0277781c",
}


def save_webp(img, path, width, quality=80):
    img = img.copy()
    if img.width > width:
        img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
    img.save(path, "WEBP", quality=quality, method=6)
    print(f"  {path.relative_to(ROOT)}  {img.width}x{img.height}  {path.stat().st_size // 1024} KB")


def main():
    (OUT / "pg").mkdir(parents=True, exist_ok=True)
    (OUT / "stock").mkdir(parents=True, exist_ok=True)

    print("Property photos")
    for file, name in PROPERTY_PHOTOS.items():
        img = ImageOps.exif_transpose(Image.open(SRC / file)).convert("RGB")
        for w in (800, 1600):
            save_webp(img, OUT / "pg" / f"{name}-{w}.webp", w)

    print("Link preview")
    og = ImageOps.fit(ImageOps.exif_transpose(Image.open(SRC / OG_SOURCE)).convert("RGB"), (1200, 630), Image.LANCZOS)
    og.save(OUT / "og-image.jpg", "JPEG", quality=82, optimize=True, progressive=True)
    print("  public/images/og-image.jpg")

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
