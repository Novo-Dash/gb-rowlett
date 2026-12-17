"""
build-images.py — gera as imagens da LP em public/img/ + src/data/media.json.

Cada entrada: (nome, origem, proporção w:h, larguras, foco (x, y) 0–1, [qualidade AVIF]).
A origem é recortada no foco para a proporção fixa e exportada em AVIF e WebP
em cada largura. As proporções são as mesmas do CSS (aspect-ratio): trocar a
foto de origem nunca muda o layout. HEIC do iPhone entra direto (pillow-heif).

Origens em brand/ (fora do git): brand/drive/<pasta>/ (Drive do cliente),
brand/lindale/ (fotos da GB Lindale usadas como placeholder MARCADO),
brand/logo/. Uso: python scripts/build-images.py [nome ...]
(com nomes, gera só essas e mantém o resto do manifesto).

As imagens saem da Vercel com cache immutable de 1 ano: foto nova = NOME novo,
nunca o mesmo arquivo por cima (senão quem já visitou continua vendo a antiga).
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageOps, ImageEnhance
from pillow_heif import register_heif_opener

register_heif_opener()

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / "brand"
OUT = ROOT / "public" / "img"
OUT.mkdir(parents=True, exist_ok=True)

D = "drive/10-08"
O = "drive/obras"
F = "drive/fotos"
N = "academia-nova-2026-12-16"  # a academia pronta (ClickUp 17twvjxb8an)

# nome, origem (relativa a brand/), (w, h), larguras, foco (x, y), [q_avif], [caixa (x0, y0, x1, y1) 0–1 antes do recorte]
IMAGES = [
    # hero (16 dez 2026): o tatame pronto com o letreiro na parede. O recorte põe o letreiro
    # ACIMA do título (nunca atrás dele). Celular 5:9, desktop 16:9 e ultrawide ~2,8:1.
    ("mat-d",      f"{N}/IMG_2450.jpg",    (16, 9), [1280, 1920], (0.5, 0.5), 50, (0, 0.4193, 1, 0.7357)),
    ("mat-w",      f"{N}/IMG_2450.jpg",    (425, 152), [1920, 2550], (0.5, 0.5), 50, (0, 0.4510, 1, 0.6522)),
    ("mat-m",      f"{N}/IMG_2450.jpg",    (5, 9),  [420, 600, 840], (0.5, 0.5), 46, (0.323, 0.377, 0.916, 0.977)),
    ("logo",       "logo/gb-mark.png",     (1, 1),  [112, 160],   (0.5, 0.5)),
    # programas 3/4: fotos novas do Adryan (9 out 2026), já tratadas, 394px de origem
    ("p-lc1",      "programs/p-lc1.webp",     (3, 4),  [360, 600],   (0.5, 0.5)),
    ("p-lc2",      "programs/p-lc2.webp",     (3, 4),  [360, 600],   (0.5, 0.5)),
    ("p-juniors",  "programs/p-juniors.webp", (3, 4),  [360, 600],   (0.5, 0.5)),
    ("p-adults",   "programs/p-adults.webp",  (3, 4),  [360, 600],   (0.5, 0.5)),
    # a academia pronta 4/5 (cliente, 16 dez 2026): as duas fileiras de "Behind the doors"
    ("room-1",     f"{N}/IMG_2344.jpg",    (4, 5),  [360, 640, 1280], (0.5, 0.62)),
    ("room-2",     f"{N}/IMG_2451.jpg",    (4, 5),  [360, 640, 1280], (0.5, 0.5)),
    ("room-3",     f"{N}/IMG_2453.jpg",    (4, 5),  [360, 640, 1280], (0.5, 0.52)),
    ("room-4",     f"{N}/IMG_2349.jpg",    (4, 5),  [360, 640, 1280], (0.45, 0.5)),
    ("room-5",     f"{N}/IMG_2456.jpg",    (4, 5),  [360, 640, 1280], (0.5, 0.45)),
    ("room-6",     f"{N}/IMG_2322.jpg",    (4, 5),  [360, 640, 1280], (0.5, 0.5)),
    ("room-7",     f"{N}/IMG_2448.jpg",    (4, 5),  [360, 640, 1280], (0.5, 0.5)),
    ("room-8",     f"{N}/IMG_2344.jpg",    (4, 5),  [360, 640, 1280], (0.5, 0.5), 58, (0.0, 0.46, 0.4, 0.74)),
    ("room-9",     f"{N}/IMG_2452.jpg",    (4, 5),  [360, 640, 1280], (0.5, 0.5)),
    ("room-10",    f"{N}/IMG_2344.jpg",    (4, 5),  [360, 640, 1280], (0.5, 0.5), 58, (0.6, 0.37, 1.0, 0.65)),
    # para os pais 4/5: as fotos dos três cards (Adryan, 9 out 2026), já tratadas
    ("parents-1",  "parents/1.webp",      (517, 549), [360, 517], (0.5, 0.5)),
    ("parents-2",  "parents/2.webp",      (517, 549), [360, 517], (0.5, 0.5)),
    ("parents-3",  "parents/3.webp",      (517, 549), [360, 517], (0.5, 0.5)),
    # sem experiência: o recorte do coach sem fundo (PNG/WebP com alfa), de pé na borda da seção
    ("coach",      "coach/coach.webp",     (599, 616), [480, 800, 1198], (0.5, 0.5)),
    # abertura: a recepção e as portas de vidro, 16/9, ao fundo (sem letreiro atrás do título)
    ("doors",      f"{N}/IMG_2453.jpg",    (16, 9), [960, 1440, 1920], (0.5, 0.53), 48),
]

# Fotos de celular e de câmera convivem: a mesma curva (contraste +6, saturação −8).
# As da academia ficam cruas (são prova); as dos programas já chegaram tratadas. O logo não é foto.
RAW = {"parents-1", "parents-2", "parents-3", "p-lc1", "p-lc2", "p-juniors", "p-adults", "logo", "mat-d", "mat-w", "mat-m", "doors", *(f"room-{i}" for i in range(1, 11))}


def crop_to(im: Image.Image, ratio, focus):
    rw, rh = ratio
    W, H = im.size
    target = rw / rh
    if W / H > target:  # largo demais: corta lados
        nw = round(H * target)
        x = min(max(round(W * focus[0] - nw / 2), 0), W - nw)
        return im.crop((x, 0, x + nw, H))
    nh = round(W / target)
    y = min(max(round(H * focus[1] - nh / 2), 0), H - nh)
    return im.crop((0, y, W, y + nh))


def main():
    only = set(sys.argv[1:])
    path = ROOT / "src" / "data" / "media.json"
    old = json.loads(path.read_text(encoding="utf-8")) if only else {}
    manifest = {}
    for name, src, ratio, widths, focus, *rest in IMAGES:
        if only and name not in only:
            manifest[name] = old[name]
            continue
        q_avif = rest[0] if rest else 58
        src_im = ImageOps.exif_transpose(Image.open(BRAND / src))
        has_alpha = src_im.mode in ("RGBA", "LA") or (src_im.mode == "P" and "transparency" in src_im.info)
        im = src_im.convert("RGBA" if has_alpha else "RGB")
        if len(rest) > 1:
            x0, y0, x1, y1 = rest[1]
            im = im.crop((round(x0 * im.width), round(y0 * im.height), round(x1 * im.width), round(y1 * im.height)))
        im = crop_to(im, ratio, focus)
        if name not in RAW and not has_alpha:
            im = ImageEnhance.Contrast(im).enhance(1.06)
            im = ImageEnhance.Color(im).enhance(0.92)
        made = []
        for w in sorted({min(w, im.width) for w in widths}):  # nunca amplia
            h2 = round(w * ratio[1] / ratio[0])
            out = im.resize((w, h2), Image.LANCZOS)
            out.save(OUT / f"{name}-{w}.webp", "WEBP", quality=78, method=6)
            out.save(OUT / f"{name}-{w}.avif", "AVIF", quality=q_avif, speed=5)
            made.append(w)
        manifest[name] = {"ratio": list(ratio), "widths": made}
        print(f"{name:10s} {ratio} {made}  (origem {im.width}px)")
    path.write_text(json.dumps(manifest, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
