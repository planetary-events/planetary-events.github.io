import sys
# Atténue les coutures verticales de la mosaïque de la texture de Saturne : éclaircit seulement (jamais n assombrit), taches claires exclues et non modifiées,
# correction cohérente verticalement, calottes au-delà de 72° uniformisées. Usage : python3 coutures.py saturne_origine.jpg ../../../work/tex/saturne.jpg [qualité]
import numpy as np
from PIL import Image
from scipy.ndimage import median_filter, gaussian_filter1d, gaussian_filter
src=sys.argv[1] if len(sys.argv)>1 else '/home/claude/srcgit/saturne/tools/texture/saturne_origine.jpg'
dst=sys.argv[2] if len(sys.argv)>2 else 'saturne_corr3.jpg'; qual=int(sys.argv[3]) if len(sys.argv)>3 else 90
im=np.asarray(Image.open(src).convert('RGB')).astype(float)
H,W,_=im.shape
lat=90-(np.arange(H)+0.5)*180/H
def passe(img,sig,med,vs,hi):
    out=img.copy(); L=img.mean(axis=2)
    # taches claires (tempêtes) : plus claires que leur latitude de plus de 4 % -> ni comptées dans la correction, ni modifiées
    rowref=np.median(L,axis=1,keepdims=True); clair=gaussian_filter((L>rowref*1.04).astype(float),4)>0.05
    for c in range(3):
        ch=img[...,c].copy(); ch[clair]=np.broadcast_to(np.median(ch,axis=1,keepdims=True),ch.shape)[clair]
        m=median_filter(ch,size=(1,med),mode='wrap'); lp=gaussian_filter1d(m,sig,axis=1,mode='wrap')
        ratio=np.median(lp,axis=1,keepdims=True)/lp
        g=gaussian_filter1d(ratio,vs,axis=0,mode='nearest')          # couture = verticale, cohérente sur de nombreuses latitudes
        w=np.clip((np.abs(lat)-72)/8,0,1)[:,None]; g=(1-w)*g+w*ratio  # calottes polaires uniformisées
        g=np.clip(g,1.0,hi)                                            # on éclaircit seulement, jamais on n'assombrit
        g=np.where(clair,1.0,g); g=gaussian_filter(g,1.5)
        out[...,c]*=np.maximum(g,1.0)
    return np.clip(out,0,255)
o=passe(im,12,15,10,1.25); o=passe(o,8,11,14,1.18)
d=(o[:,:6].mean(1)-o[:,-6:].mean(1))/2
for k in range(12):
    w=(12-k)/12; o[:,k]-=d*w; o[:,W-1-k]+=d*w
Image.fromarray(o.astype(np.uint8)).save(dst,quality=qual)
