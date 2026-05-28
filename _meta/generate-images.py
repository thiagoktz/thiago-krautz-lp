#!/usr/bin/env python3
"""Gera og-image.png (1200x630) e apple-touch-icon.png (180x180) para o site."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HELVETICA = "/System/Library/Fonts/HelveticaNeue.ttc"
HELVETICA_BOLD = "/System/Library/Fonts/Helvetica.ttc"

BG       = (10, 11, 14)
SURFACE  = (21, 23, 28)
PRIMARY  = (0, 226, 122)
TEXT     = (245, 247, 250)
MUTED    = (160, 166, 179)
PURPLE   = (124, 58, 237)


def make_radial(size, color, opacity, center, radius):
    """Cria gradiente radial — círculo borrado."""
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    cx, cy = center
    r, g, b = color
    draw.ellipse(
        (cx - radius, cy - radius, cx + radius, cy + radius),
        fill=(r, g, b, int(255 * opacity)),
    )
    return layer.filter(ImageFilter.GaussianBlur(radius=radius // 2))


def font(path, size, index=0):
    try:
        return ImageFont.truetype(path, size, index=index)
    except Exception:
        return ImageFont.load_default()


# =====================================================================
# OG IMAGE — 1200x630
# =====================================================================
def generate_og():
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), BG)

    # Radial glows
    img = img.convert("RGBA")
    img.alpha_composite(make_radial((W, H), PRIMARY, 0.18, (-50, -30), 520))
    img.alpha_composite(make_radial((W, H), PURPLE, 0.10, (W + 100, H + 60), 480))
    img = img.convert("RGB")

    d = ImageDraw.Draw(img)

    # Margem
    PAD = 80

    # Eyebrow line + label
    d.line((PAD, 110, PAD + 56, 110), fill=PRIMARY, width=2)
    f_eyebrow = font(HELVETICA, 24)
    d.text((PAD + 76, 100), "PERFORMANCE DIGITAL", font=f_eyebrow, fill=TEXT)

    # Title (3 lines)
    # "Landing pages que" / "convertem para" / "tráfego pago."
    f_title = font(HELVETICA_BOLD, 92, index=1)  # Helvetica Bold
    title_lines = ["Landing pages que", "convertem para"]
    accent_line = "tráfego pago."

    y = 175
    for line in title_lines:
        d.text((PAD, y), line, font=f_title, fill=TEXT)
        y += 100

    # Accent line in green
    d.text((PAD, y), accent_line, font=f_title, fill=PRIMARY)

    # Footer — wordmark + domain
    f_brand = font(HELVETICA_BOLD, 30, index=1)
    f_domain = font(HELVETICA, 20)

    # "thiago.krautz" with green dot
    brand_text_pre = "thiago"
    brand_dot = "."
    brand_text_post = "krautz"

    # Measure to draw inline
    bbox_pre = d.textbbox((0, 0), brand_text_pre, font=f_brand)
    bbox_dot = d.textbbox((0, 0), brand_dot, font=f_brand)
    w_pre = bbox_pre[2] - bbox_pre[0]
    w_dot = bbox_dot[2] - bbox_dot[0]

    brand_y = H - 90
    x = PAD
    d.text((x, brand_y), brand_text_pre, font=f_brand, fill=TEXT)
    x += w_pre
    d.text((x, brand_y), brand_dot, font=f_brand, fill=PRIMARY)
    x += w_dot
    d.text((x, brand_y), brand_text_post, font=f_brand, fill=TEXT)

    # Domain on the right
    domain = "thiagolp.edatica.com.br"
    bbox_dom = d.textbbox((0, 0), domain, font=f_domain)
    w_dom = bbox_dom[2] - bbox_dom[0]
    d.text((W - PAD - w_dom, brand_y + 8), domain, font=f_domain, fill=MUTED)

    # Subtle bottom-left L-mark accent (mirror of site's photo treatment)
    L_SIZE = 36
    L_OFFSET = 32
    d.line((L_OFFSET, H - L_OFFSET - L_SIZE, L_OFFSET, H - L_OFFSET), fill=PRIMARY, width=2)
    d.line((L_OFFSET, H - L_OFFSET, L_OFFSET + L_SIZE, H - L_OFFSET), fill=PRIMARY, width=2)

    # Top-right
    d.line((W - L_OFFSET - L_SIZE, L_OFFSET, W - L_OFFSET, L_OFFSET), fill=PRIMARY, width=2)
    d.line((W - L_OFFSET, L_OFFSET, W - L_OFFSET, L_OFFSET + L_SIZE), fill=PRIMARY, width=2)

    out = ROOT / "og-image.png"
    img.save(out, "PNG", optimize=True)
    print(f"  ✓ og-image.png ({out.stat().st_size // 1024} KB)")


# =====================================================================
# APPLE TOUCH ICON — 180x180
# =====================================================================
def generate_apple_icon():
    S = 180
    img = Image.new("RGB", (S, S), BG)
    img = img.convert("RGBA")

    # Round corners (iOS does this automatically, but draw for non-iOS contexts)
    # Skip — iOS clips. Just leave as solid square.

    d = ImageDraw.Draw(img)

    # K stylized — same as favicon but scaled
    # Original SVG path scaled to 180:
    # M 10 8 L 10 24 M 10 16 L 22 8 M 13.5 16 L 22 24 (in 32x32 viewBox)
    # Scale factor: 180/32 = 5.625
    scale = S / 32
    def p(x, y):
        return (int(x * scale), int(y * scale))

    sw = int(2.75 * scale)
    color = PRIMARY

    # Vertical line of K
    d.line([p(10, 8), p(10, 24)], fill=color, width=sw)
    # Upper diagonal
    d.line([p(10, 16), p(22, 8)], fill=color, width=sw)
    # Lower diagonal
    d.line([p(13.5, 16), p(22, 24)], fill=color, width=sw)

    img = img.convert("RGB")
    out = ROOT / "apple-touch-icon.png"
    img.save(out, "PNG", optimize=True)
    print(f"  ✓ apple-touch-icon.png ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    print("Generating images...")
    generate_og()
    generate_apple_icon()
    print("Done.")
