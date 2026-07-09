"""Bright stylized animated field social card."""
from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT_GIF = ROOT / "content/assets/social/pranav-social-card.gif"
OUT_PNG = ROOT / "content/assets/social/pranav-social-card.png"

W, H = 1200, 630
FRAMES = 28
DURATION_MS = 70
NAME = "Pranav Harikumar"


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def draw_clouds(img: Image.Image, t: float) -> None:
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    wind = math.sin(t * math.pi * 2)
    wind2 = math.sin(t * math.pi * 2 + 1.3)
    # Continuous left→right drift that wraps, plus a soft bob
    drift = (t * W * 0.35) % (W + 200)
    clouds = [
        ((180 + drift) % (W + 200) - 100, 95 + wind * 6, 95, 38),
        ((430 + drift * 0.85) % (W + 200) - 100, 135 + wind2 * 5, 72, 30),
        ((790 + drift * 1.1) % (W + 200) - 100, 85 + wind * 4, 115, 42),
        ((1000 + drift * 0.7) % (W + 200) - 100, 155 + wind2 * 6, 82, 32),
        ((300 + drift * 0.95) % (W + 200) - 100, 175 + wind * 3, 55, 22),
    ]
    for cx, cy, rx, ry in clouds:
        for ox, oy, srx, sry in (
            (0, 0, rx, ry),
            (-rx * 0.45, 8, rx * 0.55, ry * 0.75),
            (rx * 0.4, 5, rx * 0.5, ry * 0.7),
            (-rx * 0.1, -10, rx * 0.4, ry * 0.55),
        ):
            d.ellipse(
                [cx + ox - srx, cy + oy - sry, cx + ox + srx, cy + oy + sry],
                fill=(255, 255, 255, 230),
            )
    img.alpha_composite(overlay)


def hill_points(base_y: float, t: float, phase: float, amp: float) -> list[tuple[float, float]]:
    pts = [(0, H)]
    for x in range(0, W + 1, 12):
        y = (
            base_y
            + math.sin(x * 0.0045 + t * math.pi * 2 + phase) * amp
            + math.sin(x * 0.011 + phase) * amp * 0.7
        )
        pts.append((x, y))
    pts.append((W, H))
    return pts


def draw_hills(draw: ImageDraw.ImageDraw, t: float) -> None:
    draw.polygon(hill_points(H * 0.50, t, 0.0, 12), fill=(120, 220, 130))
    draw.polygon(hill_points(H * 0.56, t, 1.4, 10), fill=(78, 200, 95))
    draw.rectangle([0, int(H * 0.60), W, H], fill=(54, 190, 72))


def draw_grass(draw: ImageDraw.ImageDraw, t: float) -> None:
    rows = [
        (H * 0.64, 60, 75, (70, 205, 85)),
        (H * 0.74, 75, 100, (48, 180, 65)),
        (H * 0.86, 90, 125, (36, 155, 55)),
        (H * 0.97, 100, 145, (28, 135, 48)),
    ]
    gust = math.sin(t * math.pi * 2)
    for base_y, count, height, color in rows:
        for i in range(count):
            x = (i / max(count - 1, 1)) * (W + 50) - 25 + ((i * 17) % 13) - 6
            phase = i * 0.55 + base_y * 0.02
            # Stronger, readable sway for a looping cartoon field
            sway = math.sin(t * math.pi * 2 + phase) * 34 + gust * 14
            tip_x = x + sway
            tip_y = base_y - height * (0.72 + ((i * 13) % 10) / 35)
            mid_x = x + sway * 0.55
            mid_y = (base_y + tip_y) / 2
            width = 2 + (i % 3)
            draw.line([(x, base_y), (mid_x, mid_y), (tip_x, tip_y)], fill=color, width=width)


def draw_flowers(draw: ImageDraw.ImageDraw, t: float) -> None:
    colors = [(255, 105, 140), (255, 214, 90), (255, 255, 255), (120, 200, 255)]
    for i in range(32):
        fx = ((i * 97) % W) + math.sin(t * math.pi * 2 + i * 0.7) * 10
        fy = H * 0.68 + ((i * 53) % int(H * 0.28)) + math.cos(t * math.pi * 2 + i) * 3
        r = 3 + (i % 3)
        draw.ellipse([fx - r, fy - r, fx + r, fy + r], fill=colors[i % len(colors)])


def draw_name(draw: ImageDraw.ImageDraw) -> None:
    font = ImageFont.truetype(r"C:\Windows\Fonts\georgia.ttf", 40)
    # Offset lower-left, clear of dense grass tips
    x, y = 56, H - 70
    draw.text((x + 1, y + 2), NAME, font=font, fill=(20, 70, 35, 100))
    draw.text((x, y), NAME, font=font, fill=(255, 255, 255, 255))


def make_frame(frame: int) -> Image.Image:
    t = frame / FRAMES
    img = Image.new("RGBA", (W, H), (92, 168, 255, 255))
    draw = ImageDraw.Draw(img)

    # Sky gradient
    for y in range(H):
        u = y / (H - 1)
        if u < 0.55:
            k = u / 0.55
            color = (
                int(lerp(74, 130, k)),
                int(lerp(160, 200, k)),
                int(lerp(255, 255, k)),
                255,
            )
        else:
            k = (u - 0.55) / 0.45
            color = (
                int(lerp(130, 190, k)),
                int(lerp(200, 230, k)),
                int(lerp(255, 255, k)),
                255,
            )
        draw.line([(0, y), (W, y)], fill=color)

    # Sun + glow
    sun_x = W * 0.78 + math.sin(t * math.pi * 2) * 10
    sun_y = H * 0.20
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    for i, a in enumerate((40, 70, 110, 160)):
        r = 130 - i * 28
        gd.ellipse(
            [sun_x - r, sun_y - r, sun_x + r, sun_y + r],
            fill=(255, 220, 90, a),
        )
    gd.ellipse([sun_x - 34, sun_y - 34, sun_x + 34, sun_y + 34], fill=(255, 232, 100, 255))
    img.alpha_composite(glow)

    draw_clouds(img, t)
    draw = ImageDraw.Draw(img)
    draw_hills(draw, t)
    draw_grass(draw, t)
    draw_flowers(draw, t)
    draw_name(draw)
    return img.convert("RGB")


def main() -> None:
    OUT_GIF.parent.mkdir(parents=True, exist_ok=True)
    frames = [make_frame(i) for i in range(FRAMES)]
    frames[0].save(OUT_PNG)
    frames[0].save(
        OUT_GIF,
        save_all=True,
        append_images=frames[1:],
        duration=DURATION_MS,
        loop=0,
        optimize=True,
        disposal=2,
    )
    print(f"Wrote {OUT_GIF} ({OUT_GIF.stat().st_size} bytes)")
    print(f"Wrote {OUT_PNG} ({OUT_PNG.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
