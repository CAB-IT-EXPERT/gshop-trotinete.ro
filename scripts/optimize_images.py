from pathlib import Path
from PIL import Image, ImageChops


ROOT = Path(__file__).resolve().parents[1]
IMAGES = ROOT / "dist" / "assets" / "images"


def trim_alpha(image: Image.Image, padding: int = 8) -> Image.Image:
    rgba = image.convert("RGBA")
    bbox = rgba.getchannel("A").getbbox()
    if not bbox:
        return rgba
    left, top, right, bottom = bbox
    return rgba.crop((max(0, left - padding), max(0, top - padding), min(rgba.width, right + padding), min(rgba.height, bottom + padding)))


def trim_white(image: Image.Image, padding: int = 12) -> Image.Image:
    rgb = image.convert("RGB")
    background = Image.new("RGB", rgb.size, "white")
    diff = ImageChops.difference(rgb, background).convert("L")
    bbox = diff.point(lambda value: 255 if value > 12 else 0).getbbox()
    if not bbox:
        return rgb
    left, top, right, bottom = bbox
    return rgb.crop((max(0, left - padding), max(0, top - padding), min(rgb.width, right + padding), min(rgb.height, bottom + padding)))


def contain(image: Image.Image, max_size: tuple[int, int]) -> Image.Image:
    result = image.copy()
    result.thumbnail(max_size, Image.Resampling.LANCZOS)
    return result


logo = trim_white(Image.open(IMAGES / "logo-source.png"))
contain(logo, (520, 160)).save(IMAGES / "logo.webp", "WEBP", quality=90, method=6)

icon = trim_alpha(Image.open(IMAGES / "logo-icon-source.png"))
contain(icon, (256, 256)).save(IMAGES / "logo-icon.webp", "WEBP", quality=92, method=6)

scooter = trim_alpha(Image.open(IMAGES / "hero-scooter-source.png"), padding=18)
for size, quality in ((520, 86), (820, 88), (1120, 90)):
    contain(scooter, (size, size))
    variant = contain(scooter, (size, size))
    variant.save(IMAGES / f"hero-scooter-{size}.webp", "WEBP", quality=quality, method=6)

for source in ("logo-source.png", "logo-icon-source.png", "hero-scooter-source.png"):
    (IMAGES / source).unlink()

