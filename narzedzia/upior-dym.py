# v561: upiór w spoczynku (gif Atiego, pakiet-3.webp, wiersz „upior-idle-anim”) miał u dołu białe, kryjące plamy zamiast dymu.
# Skrypt robi z nich miękki, półprzezroczysty, chłodny dym i zapisuje osobny pasek grafika/vfx/upior-dym.webp (8 klatek 256×256). Oryginał zostaje nietknięty.
import cv2, numpy as np
a = cv2.imread('grafika/vfx/pakiet-3.webp', -1)[260:516, 0:2048].astype(np.float32); W = a.shape[1]
wyj = a.copy()
for k in range(8):
    p = a[:, k * 256:(k + 1) * 256]; rgb, al = p[..., :3], p[..., 3] / 255; lum = rgb.mean(2); y = np.arange(256)[:, None] * np.ones((1, 256))
    dym = np.clip((lum - 95) / 60, 0, 1) * np.clip((y - 148) / 14, 0, 1) * (al > .02)   # jaka część piksela to dym
    obok = cv2.dilate(dym.astype(np.float32), np.ones((7, 7), np.uint8)); wolne = 1 - cv2.erode((al > .98).astype(np.uint8), np.ones((5, 5), np.uint8)); dym = np.maximum(dym, obok * wolne * (lum > 28) * np.clip((y - 148) / 14, 0, 1) * (al > .02))   # ciemna obwódka po wycięciu też jest dymem
    pelne = dym * al * np.clip(lum / 235, .45, 1); miekki = cv2.GaussianBlur(pelne, (0, 0), 5.5) * .75 + cv2.GaussianBlur(pelne, (0, 0), 1.6) * .45
    miekki *= 1 - np.clip((y - 214) / 34, 0, 1) * .75   # przy ziemi rzednie
    cialo = al * (1 - dym); kd = np.array([118, 98, 96], np.float32); ad = np.clip(miekki * .5, 0, .46)   # BGR: przygaszony szarofiolet
    aw = cialo + ad * (1 - cialo); kol = (rgb * cialo[..., None] + kd * (ad * (1 - cialo))[..., None]) / np.maximum(aw, 1e-4)[..., None]
    wyj[:, k * 256:(k + 1) * 256, :3] = kol; wyj[:, k * 256:(k + 1) * 256, 3] = aw * 255
cv2.imwrite('grafika/vfx/upior-dym.webp', np.clip(wyj, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
