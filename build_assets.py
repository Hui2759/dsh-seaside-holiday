"""Build the derived artwork used by the Seaside Holiday theme.

The four source illustrations live outside the package (the user's asset
folder). Every output is a derived, bounded WebP/PNG that can ship with the
plugin; the source images are never modified.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

SRC = Path(r'D:\回回的工作\DSH主题素材')
OUT = Path(__file__).resolve().parent / 'assets'
OUT.mkdir(parents=True, exist_ok=True)


def save_webp(image: Image.Image, name: str, quality: int = 86) -> None:
    path = OUT / name
    image.save(path, 'WEBP', quality=quality, method=6)
    print(f'{name}: {path.stat().st_size / 1024:.1f} KiB, {image.size}')


def white_background_cutout(source: Path, threshold: int = 32) -> Image.Image:
    """Remove the connected near-white backdrop while keeping enclosed whites."""
    image = Image.open(source).convert('RGB')
    pixels = np.asarray(image).astype(np.int16)
    near_white = np.max(np.abs(pixels - 255), axis=2) <= threshold

    # Flood from every border pixel. A plain BFS in Python is slow on a 4 MP
    # image, so propagate with vectorised neighbour shifts instead.
    reach = np.zeros_like(near_white)
    reach[0, :] = near_white[0, :]
    reach[-1, :] = near_white[-1, :]
    reach[:, 0] = near_white[:, 0]
    reach[:, -1] = near_white[:, -1]
    while True:
        nxt = reach.copy()
        nxt[1:, :] |= reach[:-1, :]
        nxt[:-1, :] |= reach[1:, :]
        nxt[:, 1:] |= reach[:, :-1]
        nxt[:, :-1] |= reach[:, 1:]
        nxt &= near_white
        if np.array_equal(nxt, reach):
            break
        reach = nxt

    backdrop = reach
    # The generator watermark sits in the bottom-right corner, clear of the
    # figure; drop it so no source watermark is transported into the theme.
    backdrop[2400:, 1340:] = True
    alpha = np.where(backdrop, 0, 255).astype(np.uint8)
    rgba = np.dstack([np.asarray(image), alpha]).astype(np.uint8)
    cutout = Image.fromarray(rgba, 'RGBA')
    ys, xs = np.where(alpha > 0)
    return cutout.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def fill_transparent(image: Image.Image) -> Image.Image:
    """Flatten a mostly-opaque RGBA picture by interpolating transparent edge pixels.

    The pool-party source has transparent browser-style cut-out corners. Simply
    discarding alpha turns those corners black; filling each row between the
    nearest opaque pixels keeps the sky/roof colour instead.
    """
    rgba = np.asarray(image.convert('RGBA')).astype(np.float32)
    rgb = rgba[..., :3]
    alpha = rgba[..., 3]
    height, width = alpha.shape
    x = np.arange(width)
    for y in range(height):
        known = alpha[y] > 0.5
        if known.sum() == 0:
            if y > 0:
                rgb[y] = rgb[y - 1]
            continue
        xs = x[known]
        for channel in range(3):
            values = rgb[y, :, channel]
            rgb[y, :, channel] = np.interp(x, xs, values[known])
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), 'RGB')


def build() -> None:
    # 1. Full-body chibi cutout for the built-in desktop pet.
    chibi = white_background_cutout(SRC / '小南仆.png', threshold=32)
    pet = chibi.copy()
    pet.thumbnail((620, 1020), Image.Resampling.LANCZOS)
    save_webp(pet, 'pet.webp', quality=88)

    # 2. Big-head sticker from the upper bust of the same chibi.
    bust = chibi.crop((0, 0, chibi.width, min(1000, chibi.height)))
    a = np.asarray(bust.getchannel('A'))
    ys, xs = np.where(a > 0)
    bust = bust.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))
    bust.thumbnail((720, 720), Image.Resampling.LANCZOS)
    save_webp(bust, 'bighead.webp', quality=88)

    # 3. Day beach wallpaper. The source has a small generator mark in the
    # bottom margin; trim that margin rather than transporting the mark.
    day = Image.open(SRC / '海边南仆.png').convert('RGB')
    day = day.crop((0, 0, day.width, day.height - 80))
    day.thumbnail((1920, 1920), Image.Resampling.LANCZOS)
    save_webp(day, 'day-bg.webp', quality=86)

    # 4. Night pool-party wallpaper. The source is RGBA with transparent cut-out
    # corners; flatten them before saving because WebP/JPEG backgrounds are RGB.
    night = fill_transparent(Image.open(SRC / '海边正太.png'))
    night = night.crop((0, 0, night.width, night.height - 80))
    night.thumbnail((1800, 1800), Image.Resampling.LANCZOS)
    save_webp(night, 'night-bg.webp', quality=86)

    # 5. Tall holiday portrait used as the hero postcard.
    poster = Image.open(SRC / '成熟小弟嗲.png').convert('RGB')
    poster = poster.crop((0, 0, poster.width, poster.height - 100))
    poster.thumbnail((760, 1140), Image.Resampling.LANCZOS)
    save_webp(poster, 'poster.webp', quality=86)

    # 6. Round-ish app/plugin icon built from the big head.
    size = 512
    gradient = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    grad_pixels = np.zeros((size, size, 4), dtype=np.uint8)
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            r = int(47 + (172 - 47) * t)
            g = int(147 + (231 - 147) * t)
            b = int(190 + (232 - 190) * t)
            grad_pixels[y, x] = (r, g, b, 255)
    gradient = Image.fromarray(grad_pixels, 'RGBA')
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle((22, 22, size - 22, size - 22), radius=120, fill=255)
    icon = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    icon.paste(gradient, (0, 0), mask)
    # Soft sea-foam dots.
    draw = ImageDraw.Draw(icon)
    for cx, cy, r, a in [(92, 104, 16, 95), (438, 150, 24, 72), (410, 438, 18, 100), (92, 430, 28, 70)]:
        draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 255, 255, a))
    # White sticker ring behind the head.
    ring = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(ring).ellipse((68, 58, 444, 448), fill=(255, 253, 244, 236))
    ring = ring.filter(ImageFilter.GaussianBlur(2))
    icon = Image.alpha_composite(icon, ring)
    head = bust.copy()
    head.thumbnail((400, 400), Image.Resampling.LANCZOS)
    hx = (size - head.width) // 2
    hy = 64 + (392 - head.height) // 2
    icon.alpha_composite(head, (hx, hy))
    icon.save(OUT.parent / 'icon.png')
    save_webp(icon, 'icon.webp', quality=92)
    print('icon.png saved')


if __name__ == '__main__':
    build()
