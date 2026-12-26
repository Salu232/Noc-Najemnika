# v762: Gemini przesuwa postacie w komórkach; tu każda poza nakładana jest na swojego manekina i powstają "poprawki" do planu.
# python3 dopasuj.py <plan.json> <wynik.webp z ciecia_szesc> <wynik.txt> [podglad.jpg]  (wymaga liter obsługiwanych przez posrednie.poza)
import sys, json, numpy as np, cv2
from PIL import Image
plan, web, txt = sys.argv[1:4]; pod = sys.argv[4] if len(sys.argv) > 4 else None; sys.argv = ['x', 'tb0']
import posrednie as p
o = json.load(open(txt)); A = Image.open(web).convert('RGBA'); popr = {}; W = Image.new('RGB', (6 * 270, 270 * max(1, -(-len(o) // 6))), (74, 82, 72)); G = 300
for n, (k, r) in enumerate(o.items()):
    p.ARK[k] = ('_', tuple(r)); p.OBR['_'] = np.asarray(A).astype(np.float32); im, an, q, sk, niz, kier = p.poza(k); p.mc.kamera(p.KAM[kier]); L = p.kosci(q, sk, niz)[0]
    M = np.zeros((2 * G, 2 * G), np.float32); al = np.zeros_like(M); t = lambda v: tuple(int(round(z)) for z in v + G)
    for a, b, r0 in L: cv2.line(M, t(a), t(b), 1, max(3, int(r0 * 1.5)))
    al8 = (im[..., 3] > 128).astype(np.float32); x0, y0 = int(G - an[0]), int(G - an[1]); al[y0:y0 + al8.shape[0], x0:x0 + al8.shape[1]] = al8
    # stopy i głowa ważą więcej niż środek, bo środek pasuje wszędzie
    R = cv2.matchTemplate(cv2.copyMakeBorder(al, 50, 50, 50, 50, cv2.BORDER_CONSTANT), M * 2 - (cv2.dilate(M, np.ones((9, 9))) - M) * .6, cv2.TM_CCORR); _, w, _, (dx, dy) = cv2.minMaxLoc(R); dx, dy = dx - 50, dy - 50   # przesunięcie manekina na postać
    popr[k] = [1, -dx, -dy]
    if pod:
        ob = Image.fromarray(im.astype(np.uint8)); X, Y = 270 * (n % 6) + 130, 270 * (n // 6) + 235; W.paste(ob, (int(X - an[0] - dx), int(Y - an[1] - dy)), ob); D = np.asarray(W).copy()
        for a, b, r0 in L: cv2.line(D, tuple(int(z) for z in a + (X, Y)), tuple(int(z) for z in b + (X, Y)), (255, 230, 60), 1)
        W = Image.fromarray(D)
if pod: W.save(pod)
print(json.dumps(popr))
