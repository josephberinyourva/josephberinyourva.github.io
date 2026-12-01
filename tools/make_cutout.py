"""Remove the plain white background from the portrait (flood fill from the edges)
and save it with a transparent background. Usage (from the repo root): python3 tools/make_cutout.py joseph.webp /tmp/joseph-cutout.png joseph-cutout.webp"""
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

src, out_png, out_webp = sys.argv[1], sys.argv[2], sys.argv[3]
img = Image.open(src).convert("RGB")
rgb = np.asarray(img).astype(np.float32)
h, w, _ = rgb.shape
mn = rgb.min(axis=2)
mx = rgb.max(axis=2)
# "Paper white": bright and nearly colourless
whiteish = (mn > 232) & ((mx - mn) < 22)

# Flood fill the white region that touches the border of the image
bg = np.zeros((h, w), bool)
q = deque()
for x in range(w):
    for y in (0, h - 1):
        if whiteish[y, x] and not bg[y, x]:
            bg[y, x] = True
            q.append((y, x))
for y in range(h):
    for x in (0, w - 1):
        if whiteish[y, x] and not bg[y, x]:
            bg[y, x] = True
            q.append((y, x))
while q:
    y, x = q.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < h and 0 <= nx < w and not bg[ny, nx] and whiteish[ny, nx]:
            bg[ny, nx] = True
            q.append((ny, nx))

# Soft edge: in a thin band next to the background, fade out pixels that are close to white
bg_img = Image.fromarray((bg * 255).astype(np.uint8))
band = np.asarray(bg_img.filter(ImageFilter.MaxFilter(5))) > 0
band &= ~bg
alpha = np.ones((h, w), np.float32)
alpha[bg] = 0.0
soft = np.clip((250.0 - mn) / 60.0, 0.0, 1.0)
alpha[band] = soft[band]
alpha_img = Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
a = np.asarray(alpha_img).astype(np.float32) / 255.0

# Remove the white fringe from semi-transparent pixels (un-mix the white background)
safe = np.maximum(a, 0.05)[..., None]
clean = np.clip((rgb - (1.0 - safe) * 255.0) / safe, 0, 255)
clean = np.where(a[..., None] > 0.98, rgb, clean)

out = np.dstack([clean, a * 255.0]).astype(np.uint8)
res = Image.fromarray(out).convert("RGBA")
res.save(out_png, optimize=True)
res.save(out_webp, quality=86, method=6)
print("background pixels:", int(bg.sum()), "of", h * w)
