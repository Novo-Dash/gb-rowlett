"""
build-referral-images.py: as imagens da /referral em public/img/referral/.

Origens em brand/ (fora do git):
- brand/drive/10-08/  fotos do Drive do cliente: o professor dando aula particular.
- brand/drive/obras/  a fachada (1 mês de mensalidade).
- brand/referral/chs-*  as artes de produto do referral da GB Charleston SEM texto nem
  marca de Charleston (camiseta, moletom, kimono GB1) e o relógio recortado da arte do
  Apple Watch (o texto "Ultra 3" fica fora do recorte).
- brand/referral/mel-*  os recortes com alfa do referral da GB Melbourne (kimono,
  rashguard, camiseta), montados juntos no "Adidas Gear Bundle".

Prêmios em 3:2 (440 e 760 px), faixa de fotos do topo em 3:4 (300 e 560 px); a faixa
intercala estas com as fotos de programas e pais que já estão em public/img/.
Uso: python scripts/build-referral-images.py
"""
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter, ImageDraw
from pillow_heif import register_heif_opener

register_heif_opener()

ROOT = Path(__file__).resolve().parent.parent
B = ROOT / "brand"
OUT = ROOT / "public" / "img" / "referral"
OUT.mkdir(parents=True, exist_ok=True)

D = B / "drive" / "10-08"


def load(p):
    return ImageOps.exif_transpose(Image.open(p)).convert("RGB")


def crop(im, ratio, focus=(0.5, 0.5), zoom=1.0):
    w, h = im.size
    rw, rh = ratio
    if w / h > rw / rh:
        cw, ch = h * rw / rh, h
    else:
        cw, ch = w, w * rh / rw
    cw, ch = cw / zoom, ch / zoom
    x = min(max(focus[0] * w - cw / 2, 0), w - cw)
    y = min(max(focus[1] * h - ch / 2, 0), h - ch)
    return im.crop((round(x), round(y), round(x + cw), round(y + ch)))


def save(name, im, widths, q=78):
    for wd in widths:
        r = im if im.width <= wd else im.resize((wd, round(im.height * wd / im.width)), Image.LANCZOS)
        r.save(OUT / f"{name}-{wd}.webp", "WEBP", quality=q, method=6)
        r.save(OUT / f"{name}-{wd}.avif", "AVIF", quality=max(q - 26, 40))
        print(f"{name}-{wd}  {r.size}")


REWARD_W = [440, 760]
STRIP_W = [300, 560]

# ── Prêmios (3:2) ───────────────────────────────────────────────────────
# artes de produto da Charleston: já vêm 3:2-ish (621x402), só o recorte
for name, src, focus in [
    ("shirt", "chs-shirt.webp", (0.5, 0.5)),
    ("hoodie", "chs-hoodie.webp", (0.5, 0.5)),
    ("gi", "chs-gi.webp", (0.5, 0.5)),
]:
    save(f"r-{name}", crop(load(B / "referral" / src), (3, 2), focus), REWARD_W)

# aulas particulares: o professor do Rowlett no tatame, um a um
for name, src, focus, zoom in [
    ("private-1", "IMG_0202.HEIC", (0.5, 0.5), 1.0),
    ("private-3", "IMG_0219.HEIC", (0.5, 0.55), 1.0),
    ("private-5", "IMG_0224.HEIC", (0.55, 0.45), 1.0),
]:
    save(f"r-{name}", crop(load(D / src), (3, 2), focus, zoom), REWARD_W)

# 1 mês de mensalidade: a fachada com o letreiro
save("r-tuition", crop(load(B / "drive" / "obras" / "IMG_0713.HEIC"), (3, 2), (0.5, 0.36), 1.15), REWARD_W)

# Apple Watch: só o relógio (lado direito da arte), sobre o mesmo fundo escuro dela
watch = load(B / "referral" / "chs-watch.webp")
ww, wh = watch.size
part = watch.crop((round(ww * 0.6), 0, ww, wh))
H = 507
part = part.resize((round(part.width * H / part.height), H), Image.LANCZOS)
canvas = Image.new("RGB", (760, H), watch.getpixel((round(ww * 0.6), 6)))
# fundo: o tom do canto da arte, levemente em degradê
bg = watch.crop((round(ww * 0.6), 0, round(ww * 0.66), wh)).resize((760, H)).filter(ImageFilter.GaussianBlur(40))
canvas.paste(bg)
x = 760 - part.width - 40
mask = Image.new("L", part.size, 255)
dm = ImageDraw.Draw(mask)
fade = 90
for i in range(fade):
    dm.line([(i, 0), (i, H)], fill=round(255 * i / fade))
canvas.paste(part, (x, 0), mask)
save("r-watch", canvas, REWARD_W)

# Adidas Gear Bundle: kimono no centro, rashguard e camiseta atrás, sombra suave
bundle = Image.new("RGBA", (1140, 760), (243, 242, 238, 255))
d = ImageDraw.Draw(bundle)
for i in range(760):  # chão claro: papel 2 → um tom abaixo
    t = i / 760
    c = round(243 - 18 * t), round(242 - 18 * t), round(238 - 16 * t)
    d.line([(0, i), (1140, i)], fill=c + (255,))


def place(src, height, cx, base_y):
    im = Image.open(B / "referral" / src).convert("RGBA")
    im = im.resize((round(im.width * height / im.height), height), Image.LANCZOS)
    sh = Image.new("RGBA", im.size, (13, 14, 18, 0))
    sh.putalpha(im.getchannel("A").point(lambda a: a * 0.35))
    sh = sh.filter(ImageFilter.GaussianBlur(22))
    x, y = round(cx - im.width / 2), base_y - height
    bundle.alpha_composite(sh, (x + 18, y + 26))
    bundle.alpha_composite(im, (x, y))


place("mel-200-rash-guard.webp", 560, 300, 700)
place("mel-100-shirt.webp", 560, 850, 700)
place("mel-500-gi.webp", 660, 570, 740)
save("r-bundle", bundle.convert("RGB"), REWARD_W)

# ── Faixa de fotos do topo (3:4) ────────────────────────────────────────
for i, (src, focus) in enumerate([
    ("IMG_0210.HEIC", (0.62, 0.5)),
    ("IMG_0228.HEIC", (0.6, 0.6)),
    ("IMG_0192.HEIC", (0.5, 0.4)),
    ("IMG_0221.HEIC", (0.5, 0.55)),
    ("IMG_0213.HEIC", (0.5, 0.55)),
], 1):
    save(f"s-{i}", crop(load(D / src), (3, 4), focus), STRIP_W, q=74)

# ── Banner da seção 2 (a arte do Matheus Muniz, A4 em pé; o PNG fica em brand/) ──
banner = Image.open(B / "referral" / "banner-referral.png").convert("RGB")
for w in (640, 1000, 1400):
    banner.resize((w, round(banner.height * w / banner.width)), Image.LANCZOS).save(
        OUT / f"banner-{w}.webp", "WEBP", quality=84, method=6)
