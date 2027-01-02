"""Mesure de la longitude L3 de la GTR et de l'ovale BA sur une planche de S. Mizumoto (ALPO-Japan).

Usage : python3 mesure_planche.py planche.pdf dates.txt
  dates.txt : une ligne par vignette, dans l'ordre de la planche (page par page, de haut en bas),
  au format « AAAA-MM-JJ hh:mm|filtre|observateur », filtre = c (couleur), CH4, IR685, Bleu, UV, Vert…
Sortie : lignes CSV tache,date_TU,observateur,filtre,L3,L2 à ajouter à mesures_taches.csv.

Méthode (planche du 2 janv. 2027) :
  - échelle L3 calée sur les libellés du bas (160°, 80°, 60°, 20°, 340°) ; vérifier les abscisses si la mise en page change ;
  - GTR : vignettes couleur, bande 0,30–0,68 de la hauteur, L3 52–118° ; flèches rouges et repères blancs masqués,
    puis centre des pixels les plus rouges (R − (V+B)/2, lissage gaussien 7 px, seuil 80 % du pic) ;
  - BA : vignettes méthane seulement (en couleur, l'ovale blanc est trop peu contrasté), bande 0,60–0,82, L3 118–160°,
    axe blanc et 4° de bord d'image exclus, tache claire la plus contrastée ;
  - L2 = L3 − (−118 + 0,26667 × jours depuis le 10 déc. 2025 12 h TU), même relation que cmSys() dans la page.
"""
import sys
import numpy as np, pandas as pd, pypdfium2 as pdfium
from scipy.ndimage import gaussian_filter, binary_dilation, median_filter

S = 3
LAB_L = [160, 80, 60, 20, -20.]
LAB_X = [1634.5, 2531.5, 2756.5, 3200.5, 3653.5]   # abscisses des libellés à l'échelle 3 (planche de 3900 px de large)
k, b = np.polyfit(LAB_L, LAB_X, 1)
x2L = lambda x: (x - b) / k
d23 = lambda t: -118 + 0.26667 * ((t - pd.Timestamp('2025-12-10 12:00', tz='UTC')).total_seconds() / 86400)


def bands(p):
    H = p.shape[0]; xa, xb = int(k*120+b), int(k*60+b); m = p[:, xa:xb].mean(axis=(1, 2)) > 25; runs = []; y = 0
    while y < H:
        if m[y]:
            y1 = y
            while y < H and m[y]: y += 1
            if y - y1 > 240: runs.append((y1, y))
        else: y += 1
    return runs


def mask_ann(sub):
    return binary_dilation(((sub[..., 0]-sub[..., 1]) > 110) | (sub.min(2) > 225) | ((sub[..., 0] > 200) & (sub[..., 2] < 120)), iterations=4)


def grs(p, y1, y2):
    h = y2-y1; ya, yb = y1+int(0.30*h), y1+int(0.68*h); xa, xb = int(k*118+b), int(k*52+b)
    sub = p[ya:yb, xa:xb].copy(); ann = mask_ann(sub); med = median_filter(sub, size=(1, 41, 1)); sub[ann] = med[ann]
    rs = gaussian_filter(sub[..., 0]-(sub[..., 1]+sub[..., 2])/2, 7)
    iy, ix = np.unravel_index(np.argmax(rs), rs.shape); w = int(12*-k); x0 = max(0, ix-w)
    win = rs[max(0, iy-35):iy+35, x0:ix+w]; yy, xx = np.where(win >= win.max()*0.8)
    return x2L(xa+x0+xx.mean())


def ba(p, y1, y2):
    h = y2-y1; ya, yb = y1+int(0.60*h), y1+int(0.82*h); xa, xb = int(k*160+b), int(k*118+b)
    sub = p[ya:yb, xa:xb].copy(); L = sub.mean(2); ok = (L > 25).mean(axis=0) >= 0.9; ok[:int(3*-k)] = False
    okx = np.nonzero(ok)[0]
    if len(okx) < 12*-k: return None
    m = int(4*-k); inner = np.zeros_like(ok); inner[okx.min()+m:okx.max()-m] = True; inner &= ok
    if inner.sum() < 5: return None
    ann = mask_ann(sub); med = median_filter(L, size=(1, 61)); L[ann] = med[ann]
    c = gaussian_filter(L-median_filter(L, size=(1, 81)), 5); c[:, ~inner] = -1e9
    iy, ix = np.unravel_index(np.argmax(c), c.shape); w = int(5*-k); x0 = max(0, ix-w)
    win = c[max(0, iy-25):iy+25, x0:ix+w]; yy, xx = np.where(win >= c[iy, ix]*0.7)
    return x2L(xa+x0+xx.mean())


if __name__ == '__main__':
    pdf = pdfium.PdfDocument(sys.argv[1])
    rows = [l.strip().split('|') for l in open(sys.argv[2], encoding='utf-8') if l.strip()]
    i = 0; out = []
    for pg in pdf:
        p = np.asarray(pg.render(scale=S).to_pil().convert('RGB')).astype(float)
        for (y1, y2) in bands(p):
            d, f, o = (rows[i] + ['', ''])[:3]; i += 1; t = pd.Timestamp(d, tz='UTC')
            if f == 'c': L3 = grs(p, y1, y2); out.append(('GTR', d, o, 'couleur', L3))
            if f == 'CH4':
                L3 = ba(p, y1, y2)
                if L3 is not None: out.append(('BA', d, o, 'CH4', L3))
    print('tache,date_TU,observateur,filtre,L3,L2')
    for tch, d, o, f, L3 in out:
        print(f'{tch},{d},{o},{f},{L3:.1f},{(L3-d23(pd.Timestamp(d, tz="UTC"))) % 360:.2f}')
