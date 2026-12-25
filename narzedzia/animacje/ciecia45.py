# v739: trzy pozy pchnięcia (bok, góra, dół) z obecnych rysunków serii cięć: głęboki wypad z mieczem obróconym w dłoni na wprost.
# Wypisuje wpis do ARK w gra/boh-flow.js. python3 narzedzia/animacje/ciecia45.py
import cv2, numpy as np, os
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../grafika/')
POZY = [   # nazwa, arkusz, wycinek, stopy, obrys miecza, dłoń, obrót, powiększenie ostrza
  ('tb', 'bohater-serie-bok.webp', (1959, 0, 276, 158), (0.2441, 1.0111), [(175, 82), (182, 88), (180, 95), (276, 148), (276, 158), (262, 158), (172, 109), (168, 116), (161, 113), (167, 100)], (169, 97), 25, 1),
  ('tg', 'bohater-serie-gora.webp', (1385, 0, 167, 182), (0.3979, 1.0008), [(119, 51), (126, 52), (124, 62), (167, 64), (167, 74), (120, 75), (117, 85), (111, 82), (118, 68)], (115, 70), 62, 1.3),
  ('td', 'bohater-serie-dol.webp', (1507, 0, 168, 182), (0.4082, 0.7874), [(122, 88), (128, 90), (125, 97), (168, 176), (168, 182), (160, 180), (117, 107), (112, 113), (107, 110), (115, 101)], (113, 97), -19, 1),
]
W, H, OX, OY = 420, 340, 80, 100
def maska(pkt):
    k = np.zeros((H * 4, W * 4), np.uint8); cv2.fillPoly(k, [np.int32([[(x + OX) * 4, (y + OY) * 4] for x, y in pkt])], 255)
    return cv2.GaussianBlur(cv2.resize(k, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255, (0, 0), 0.5)[:, :, None]
kl, wpis, X = [], [], 0
for n, plik, (x, y, w, h), (ax, ay), pkt, dl, kat, sk in POZY:
    f = cv2.imread(G + plik, -1)[y:y + h, x:x + w].astype(np.float32); f[:, :, :3] *= f[:, :, 3:] / 255
    a = np.zeros((H, W, 4), np.float32); a[OY:OY + h, OX:OX + w] = f; m = maska(pkt)
    M = cv2.getRotationMatrix2D((dl[0] + OX, dl[1] + OY), kat, sk); s = cv2.warpAffine(a * m, M, (W, H), flags=cv2.INTER_CUBIC).clip(0, 255); r = a * (1 - m)
    a = s + r * (1 - s[:, :, 3:] / 255); a[a[:, :, 3] < 6] = 0
    ys, xs = np.where(a[:, :, 3] > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; c = a[y0:y1, x0:x1]
    wpis.append('%s: [%d, 0, %d, %d, %.4f, %.4f, 1]' % (n, X, x1 - x0, y1 - y0, (OX + ax * w - x0) / (x1 - x0), (OY + ay * h - y0) / (y1 - y0))); kl.append(c); X += x1 - x0 + 2
s = np.zeros((max(c.shape[0] for c in kl), X, 4), np.float32); X = 0
for c in kl: s[:c.shape[0], X:X + c.shape[1]] = c; X += c.shape[1] + 2
al = s[:, :, 3:]; s[:, :, :3] = np.where(al > 0.5, s[:, :, :3] * 255 / np.maximum(al, 0.5), 0)
cv2.imwrite(G + 'bohater-serie-pchniecie.webp', s.clip(0, 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 95])
print("  pchniecia: { plik: 'bohater-serie-pchniecie.webp', k: { " + ', '.join(wpis) + ' } },')
