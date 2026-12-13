"""Make the tabletop-fantasy art for the deck: a parchment background and a
rendered 3D D20 (original art, no official D&D marks).

Usage: python3 make_fantasy_art.py <out-dir> [font.ttf]
Writes parchment.jpg (1920x1080), parchment-tag.png and d20.png (transparent).
"""
import math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = sys.argv[1]
FONT = sys.argv[2] if len(sys.argv) > 2 else "/root/.fonts/CinzelDecorative-Bold.ttf"
rng = np.random.default_rng(20)


def noise(h, w, scale):
    small = rng.random((max(2, h // scale), max(2, w // scale)))
    return np.asarray(Image.fromarray((small * 255).astype("uint8")).resize((w, h), Image.BICUBIC), float) / 255


def parchment(w, h, edge=True):
    n = 0.45 * noise(h, w, 160) + 0.3 * noise(h, w, 40) + 0.15 * noise(h, w, 10) + 0.1 * rng.random((h, w))
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.maximum(np.abs(xx / w - 0.5) * 2, np.abs(yy / h - 0.5) * 2)
    vig = np.clip((d - 0.55) / 0.45, 0, 1) ** 1.6 if edge else 0 * d
    light = np.array([244, 232, 204], float)
    darkc = np.array([196, 160, 104], float)
    t = np.clip(0.18 + 0.35 * (n - 0.5) + 0.75 * vig, 0, 1)[..., None]
    img = light * (1 - t) + darkc * t
    return Image.fromarray(img.clip(0, 255).astype("uint8"))


def d20(size=900):
    S = size * 3
    phi = (1 + 5 ** 0.5) / 2
    V = np.array([[-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0], [0, -1, phi], [0, 1, phi],
                  [0, -1, -phi], [0, 1, -phi], [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]], float)
    F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6),
         (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    # Point face 5-11-4 at the viewer, then tilt a little so neighbours show.
    c = V[[5, 11, 4]].mean(0); c /= np.linalg.norm(c)
    z = np.array([0, 0, 1.0]); ax = np.cross(c, z); s = np.linalg.norm(ax); ang = math.atan2(s, c @ z)
    ax /= s
    Kx = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    R = np.eye(3) + math.sin(ang) * Kx + (1 - math.cos(ang)) * Kx @ Kx
    def rot(a, b):
        ca, sa, cb, sb = math.cos(a), math.sin(a), math.cos(b), math.sin(b)
        return np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]]) @ np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]])
    V = (rot(-0.32, 0.22) @ R @ V.T).T
    V /= np.abs(V).max()
    scale = S * 0.42
    P = lambda p: (S / 2 + p[0] * scale, S / 2 - p[1] * scale)
    light = np.array([-0.45, 0.6, 0.66]); light /= np.linalg.norm(light)
    base = np.array([150, 18, 30], float)  # crimson resin
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    shadow = Image.new("L", (S, S), 0)
    ImageDraw.Draw(shadow).ellipse([S * 0.18, S * 0.80, S * 0.86, S * 0.95], fill=150)
    shadow = shadow.filter(ImageFilter.GaussianBlur(S * 0.03))
    img.paste(Image.new("RGBA", (S, S), (40, 25, 10, 255)), (0, 0), shadow)
    dr = ImageDraw.Draw(img)
    font = ImageFont.truetype(FONT, 200)
    faces = []
    for f in F:
        a, b, cc = V[list(f)]
        nrm = np.cross(b - a, cc - a); nrm /= np.linalg.norm(nrm)
        if nrm @ (a + b + cc) < 0: nrm = -nrm
        faces.append((f, nrm, (a + b + cc) / 3))
    vis = sorted([x for x in faces if x[1][2] > 0], key=lambda x: x[1][2])
    # Front face is 20; real d20s put 2, 8 and 14 around the 20.
    nums = iter(["3", "17", "11", "5", "16", "4", "10", "13", "19", "1"])
    neighbours = iter(["2", "8", "14"])
    front = vis[-1][0]
    for f, nrm, cen in vis:
        sh = 0.30 + 0.70 * max(0, nrm @ light)
        spec = max(0, (2 * (nrm @ light) * nrm - light) @ np.array([0, 0, 1])) ** 18
        col = base * sh + 255 * 0.55 * spec
        pts = [P(V[i]) for i in f]
        dr.polygon(pts, fill=tuple(col.clip(0, 255).astype(int)) + (255,))
        dr.line(pts + [pts[0]], fill=(214, 120, 120, 255), width=max(3, S // 300))
        if nrm[2] < 0.25: continue
        if f == front: label = "20"
        elif len(set(f) & set(front)) == 2: label = next(neighbours)
        else: label = next(nums)
        # Map a text tile onto the face plane (affine), so numbers sit on the facets.
        # Point each number's top at the face's highest corner so it reads upright.
        up = max((V[i] - cen for i in f), key=lambda v: v[1])
        e2 = up / np.linalg.norm(up); e1 = np.cross(e2, nrm); e1 /= np.linalg.norm(e1)
        r = np.linalg.norm(V[f[0]] - cen) * (0.72 if len(label) == 2 else 0.6)
        T = 400
        tile = Image.new("L", (T, T), 0)
        td = ImageDraw.Draw(tile)
        bb = td.textbbox((0, 0), label, font=font)
        td.text(((T - (bb[2] - bb[0])) / 2 - bb[0], (T - (bb[3] - bb[1])) / 2 - bb[1]), label, font=font, fill=255)
        if label in ("6", "9"):
            td.line([(T * 0.35, T * 0.8), (T * 0.65, T * 0.8)], fill=255, width=14)
        o = np.array(P(cen)); px = np.array(P(cen + e1 * r)) - o; py = np.array(P(cen - e2 * r)) - o
        # tile coords (u,v) in [0,T] -> screen: o + (u/T*2-1)*px + (v/T*2-1)*py ; invert for PIL
        A = np.array([[px[0], py[0]], [px[1], py[1]]]) * 2 / T
        Ai = np.linalg.inv(A)
        off = o - A @ np.array([T / 2, T / 2])
        coef = (Ai[0, 0], Ai[0, 1], -(Ai[0] @ off), Ai[1, 0], Ai[1, 1], -(Ai[1] @ off))
        mask = tile.transform((S, S), Image.AFFINE, coef, resample=Image.BICUBIC)
        gold = Image.new("RGBA", (S, S), (236, 196, 92, 255))
        img.paste(gold, (0, 0), mask)
    return img.resize((size, size), Image.LANCZOS)


parchment(1920, 1080).save(f"{OUT}/parchment.jpg", quality=88)
tag = parchment(900, 180, edge=False)
d = ImageDraw.Draw(tag); d.rectangle([6, 6, 893, 173], outline=(120, 82, 40), width=6)
tag.save(f"{OUT}/parchment-tag.png")
d20().save(f"{OUT}/d20.png")
print("ok")
