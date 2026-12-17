"""
build-og.py — gera a imagem de compartilhamento (Open Graph, 1200×630).

Fontes: brand/academia-nova-2026-12-16/IMG_2450.jpg (o tatame pronto, com o
letreiro e o selo na parede) e a AdihausDIN Cn Bold Italic de brand/fonts (fora do deploy). Saída: public/og.jpg.
Rodar de novo se a fachada, a marca ou o título do hero mudarem.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps
from pillow_heif import register_heif_opener

register_heif_opener()
ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
FONT = ROOT / "brand/fonts/AdihausDIN/ttf/AdihausDIN-CnBoldItalic.ttf"
BLACK, RED, PAPER = (0, 0, 0), (215, 25, 32), (255, 255, 255)

W, H = 1200, 630
src = ImageOps.exif_transpose(Image.open(ROOT / "brand/academia-nova-2026-12-16/IMG_2450.jpg")).convert("RGB")
top = round(src.height * 0.4193)
photo = src.crop((0, top, src.width, top + round(src.width * H / W))).resize((W, H), Image.LANCZOS)
veil = Image.new("RGB", (W, H), BLACK)
mask = Image.new("L", (W, H))
md = ImageDraw.Draw(mask)
for y in range(H):
    md.line([(0, y), (W, y)], fill=int(110 + 110 * (y / H)))
img = Image.composite(veil, photo, mask)
d = ImageDraw.Draw(img)
small = ImageFont.truetype(str(FONT), 34)
d.text((72, 196), "OPENING SOON · ROWLETT, TX", font=small, fill=(255, 92, 95))
f = ImageFont.truetype(str(FONT), 88)
y = 246
for t in ["A NEW GRACIE BARRA", "IS COMING TO ROWLETT.", "OPENING OFFER: $97 / 2 WEEKS."]:
    d.text((72, y), t, font=f, fill=PAPER)
    y += 92
img.save(PUB / "og.jpg", quality=86, optimize=True, progressive=True)
print("og.jpg", (PUB / "og.jpg").stat().st_size // 1024, "KB")
