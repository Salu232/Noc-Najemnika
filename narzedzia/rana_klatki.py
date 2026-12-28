# v807: Rana (portal Polany, pomysł Sala). Wycina klatki z filmów Flow na zielonym tle.
# import rana_klatki; rana_klatki.klatka(obraz BGR) -> RGBA 0…1 (720×1280)
import cv2, numpy as np
def klatka(I):
    I = I.astype(np.float32) / 255; B, G, R = I[..., 0], I[..., 1], I[..., 2]; tlo = np.median(np.concatenate([I[:80, :80].reshape(-1, 3), I[:80, -80:].reshape(-1, 3)]), 0)
    a = np.clip(1 - (G - np.maximum(R, B)) / (tlo[1] - max(tlo[0], tlo[2])), 0, 1)
    C = np.clip((I - tlo * (1 - a[..., None])) / np.maximum(a[..., None], .08), 0, 1); C[..., 1] = np.minimum(C[..., 1], np.maximum(C[..., 2] * .98, C[..., 0]))
    A = np.clip((a - .22) / .62, 0, 1); m = (A > .4).astype(np.uint8); n, L, st, _ = cv2.connectedComponentsWithStats(m)
    if n > 1:   # zostaje rana i krople (czerwone); kreski rysownika i cienie na zieleni znikają
        g = 1 + np.argmax(st[1:, 4]); zost = np.zeros(n, bool); zost[g] = True
        for k in range(1, n):
            if k != g and st[k, 4] > 12: v = C[L == k].mean(0); zost[k] = v[2] > .2 and v[2] > 1.7 * v[1] and st[k, 0] > 180 and st[k, 0] < 540
        M = cv2.GaussianBlur(cv2.dilate(zost[L].astype(np.float32) * (L > 0), np.ones((5, 5))), (0, 0), 1); A = A * np.clip(M * 1.3, 0, 1)
    return np.dstack([C[..., ::-1], A])
