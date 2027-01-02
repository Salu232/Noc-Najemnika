# v680 (Sal o kuźni: „to wygląda sztucznie”): pod zasłoną leżał ten sam malunek w tle, więc po przygaśnięciu bohater wyglądał, jakby stał na dachu albo na głazie.
# Czyści tło pod zasłoną (przezroczyste, widać trawę gry) tam, gdzie tło i zasłona to ten sam obraz. Wnętrza (inny malunek pod spodem) i podstawa przy ziemi zostają.
# python3 podspod.py <katalog grafika/kurhan z zasłonami> <katalog wyjściowy> <id> [...]        (tło bierze z gita, żeby dało się puszczać wiele razy)
import sys, json, re, os, io, subprocess, numpy as np, cv2
from PIL import Image
WE, WY, TU = sys.argv[1], sys.argv[2], os.path.dirname(os.path.abspath(__file__)); ZRODLO = os.environ.get('ZRODLO', '2a8866f')
# malowane w tle mgły i dalekie wzgórza (widok z boku) na mapie z góry wyglądały jak niebo, na którym stoi bohater; tu ich nie ma, zostaje trawa gry
PUSTE = {'kopiec': [[[-10, 60], [380, 60], [1000, 100], [1000, 340], [925, 392], [850, 396], [772, 412], [744, 440], [716, 500], [630, 515], [602, 556], [545, 562], [462, 592], [446, 622], [428, 650], [396, 700], [386, 726], [392, 746], [300, 800], [246, 812], [240, 858], [212, 842], [170, 800], [150, 790], [95, 790], [84, 868], [-10, 880]], [[160, 780], [252, 780], [256, 846], [240, 862], [208, 845], [196, 848], [168, 815]]]}
DOL = 16                                                                            # tyle px wzorca nad linią podstawy zostaje w tle (stopa muru, korzenie trawy)
# chaty (własna izba), mostka i jeziora (pod zasłoną woda) nie puszczamy
js = open(os.path.join(TU, '../../gra/rozdzialy/kurhan-wzorce.js'), encoding='utf8').read()
for id in sys.argv[3:]:
    d = json.load(open(f'{TU}/{id}.json')); w = next(json.loads(m[1]) for m in re.finditer(r'^  (\{"id":.*\}),$', js, re.M) if f'"id":"{id}"' in m[1][:40])
    sX, sY, sx, sy = *d['srodek'], *d['swiat']; kx, ky = d['kadr'][:2]; s = d['skala']
    tlo = np.asarray(Image.open(io.BytesIO(subprocess.check_output(['git', '-C', TU, 'show', f'{ZRODLO}:grafika/kurhan/wz-{id}.webp']))).convert('RGBA')).copy(); H, W = tlo.shape[:2]
    if id in PUSTE:
        pu = np.zeros((H, W), np.uint8)
        for q in PUSTE[id]: cv2.fillPoly(pu, [np.int32([[(a-kx)*s, (b-ky)*s] for a, b in q])], 1)
        ku = np.clip((1000-(np.arange(W)/s+kx))/280, 0, 1)                                    # w prawo mgła za kopcem wraca łagodnie
        tlo[..., 3] = (tlo[..., 3]*(1-cv2.GaussianBlur(pu.astype(np.float32), (0, 0), 3)*ku)).round()
    atlas = np.asarray(Image.open(f'{WE}/wz-{id}-zaslony.webp').convert('RGBA')).astype(np.float32); atlas = np.dstack([atlas[..., :3]*atlas[..., 3:]/255, atlas[..., 3]])
    bx = lambda X: ((X-sx)/d['skX']+sX-kx)*s; by = lambda Y: ((Y-sy)/d['skY']+sY-ky)*s
    kol = np.zeros((H, W, 3), np.float32); al = np.zeros((H, W), np.float32)
    for p in sorted(w['paski'], key=lambda p: p[6]):
        x, y, aw, ah, X, Y, Z = p[:7]
        if len(p) > 8 and p[8]: continue
        x0, x1, y0, y1 = bx(X), bx(X+aw*w['kx']), by(Y), by(Y+ah*w['ky']); a, b, c, e = max(0, int(x0)), min(W, int(np.ceil(x1))), max(0, int(y0)), min(H, int(np.ceil(y1)), int(by(Z)-DOL*s))
        if b <= a or e <= c: continue
        u = (np.arange(a, b)+.5-x0)/(x1-x0)*aw-.5; v = (np.arange(c, e)+.5-y0)/(y1-y0)*ah-.5; gu, gv = [q.astype(np.float32) for q in np.meshgrid(u, v)]
        q = cv2.remap(atlas[y:y+ah, x:x+aw], gu, gv, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); k = q[..., 3:]/255; kol[c:e, a:b] = kol[c:e, a:b]*(1-k)+q[..., :3]; al[c:e, a:b] = 1-(1-al[c:e, a:b])*(1-k[..., 0])
    B = tlo[..., :3].astype(np.float32); roz = cv2.GaussianBlur(np.abs(B-kol).mean(2), (0, 0), 3); ten = ((al > .97) & (roz < 14)).astype(np.uint8)
    ten = cv2.morphologyEx(ten, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); ten = cv2.morphologyEx(ten, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8)); ten &= (al > .97).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(ten); ok = np.zeros(n, bool); ok[1:] = (st[1:, 4] > 1500) & (st[1:, 3]/s*d['skY'] > 85);   # niskie rzeczy nikogo nie chowają
    ten = ok[lab]
    n, lab, st, _ = cv2.connectedComponentsWithStats((~ten).astype(np.uint8)); dz = np.zeros(n, bool); dz[1:] = st[1:, 4] < 1500; ten = ten | (dz[lab] & (al > .9))          # małe wyspy w środku też
    m = cv2.GaussianBlur(cv2.erode(ten.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1.2); m = np.where(ten, m, 0)
    # w pustym miejscu: rozmyta ziemia z otoczenia (bruk przy bruku, woda przy wodzie), a na skraju obrazu przezroczystość, czyli trawa gry
    sz = cv2.dilate(ten.astype(np.uint8), np.ones((13, 13), np.uint8)); mw, mh = W//4, H//4; mal = lambda q, i=cv2.INTER_AREA: cv2.resize(q, (mw, mh), interpolation=i)
    ms = (mal(sz.astype(np.float32)) > .01).astype(np.uint8); a4 = mal(tlo[..., 3].astype(np.float32)); mk = ((ms > 0) | (a4 < 90)).astype(np.uint8)
    k4 = cv2.inpaint(mal(B).round().clip(0, 255).astype(np.uint8), mk, 7, cv2.INPAINT_TELEA); a4 = cv2.inpaint(a4.round().clip(0, 255).astype(np.uint8), ms, 7, cv2.INPAINT_TELEA)
    gora = lambda q: cv2.resize(cv2.GaussianBlur(q, (0, 0), 2.2).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC); r = np.random.default_rng(3); ziarno = cv2.GaussianBlur(r.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.6)*14+cv2.GaussianBlur(r.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 7)*50
    N = gora(k4)*(1+ziarno[..., None]/90); M3 = m[..., None]; tlo[..., :3] = (B*(1-M3)+N*M3).clip(0, 255).round(); tlo[..., 3] = (tlo[..., 3]*(1-m)+gora(a4)*m).clip(0, 255).round()
    Image.fromarray(tlo).save(f'{WY}/wz-{id}.webp', quality=88, alpha_quality=95, method=6); print(id, 'wyczyszczone', f'{ten.mean()*100:.1f}% tła', W, H)
