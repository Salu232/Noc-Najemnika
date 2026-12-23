# v658 (Sal: „to też trzeba jakoś wzbogacić wizualnie”): okno „Stół przy ognisku”: obraz Sala z Gemini po lewej, tablica z okna osełki po prawej.
# python3 -I narzedzia/okno-stolu.py <obraz.png> <grafika> [przesuniecie_x 0–1] [jasnosc]
import sys, numpy as np
from PIL import Image, ImageDraw
OB, G = sys.argv[1:3]; px = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5; ja = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0; L, H = 512, 756
W = Image.open(G + '/ui/oselka-okno.webp').convert('RGB'); a = Image.open(OB).convert('RGB')
k = max(L / a.width, H / a.height); a = a.resize((max(L, round(a.width * k)), max(H, round(a.height * k))), Image.LANCZOS)
x = round((a.width - L) * px); y = (a.height - H) // 2; a = np.asarray(a.crop((x, y, x + L, y + H))).astype(float) * ja
yy = np.mgrid[0:H, 0:L][0]; a *= (1 - 0.35 * np.clip((yy - 610) / 146, 0, 1))[..., None]
slup = W.crop((505, 0, 512, H)); W.paste(Image.fromarray(np.clip(a, 0, 255).astype('uint8')), (0, 0)); W.paste(slup, (505, 0)); ImageDraw.Draw(W).line((504, 0, 504, H), fill=(14, 9, 6), width=3)
W.save(G + '/ui/stol-okno.webp', quality=88, method=6); print(W.size)
