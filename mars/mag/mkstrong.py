# Zones à champ magnétique fort (|ΔBr/Δlat| ≥ 3 nT/degré) d'après la carte MGS, grille de 1° (longitude est 0..360)
from PIL import Image; import numpy as np, cv2, sys, json
from scipy import ndimage
im=Image.open(sys.argv[1]).convert('RGB').crop((42,27,829,421))
a=np.asarray(im.resize((1080,540),Image.LANCZOS)).astype(float)
P=np.array([(5,21,93),(0,111,165),(0,180,230),(255,228,47),(255,182,16),(254,119,39),(226,19,46),(98,18,20)],float)
d=((a[:,:,None,:]-P[None,None])**2).sum(-1)**0.5; k=d.argmin(-1); dm=d.min(-1)
hsv=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2HSV); S=hsv[...,1]; V=hsv[...,2]
ok=(S>110)&(dm<50)&(V>85); L=np.where(ok,k+1,0)
unknown=(~ok)&~((S<=60)&(V>=95)&(V<=215))
idx=ndimage.distance_transform_edt(unknown,return_distances=False,return_indices=True); L=L[idx[0],idx[1]]; L=ndimage.median_filter(L,size=5)
strong=np.isin(L,[1,2,6,7,8]).astype(float)
S1=strong.reshape(180,3,360,3).mean((1,3))          # 1° : ligne 0 = +89.5°, colonne 0 = 0.5° E
S1=ndimage.uniform_filter(S1,size=3)                 # lissage léger
M=(S1>=0.5)
lat=89.5-np.arange(180); lon=0.5+np.arange(360)
# région principale : Terra Cimmeria / Sirenum (est 120–250, sud de −20°), composante connexe
lab,n=ndimage.label(M)
box=np.zeros_like(M); box[np.ix_((lat<=-20),(lon>=120)&(lon<=250))]=True
keep=set(np.unique(lab[box&M]))-{0}
sizes={i:(lab==i).sum() for i in keep}
main=np.isin(lab,[i for i,s in sizes.items() if s>=40])&box
print('fort total',M.sum(),'principale',main.sum(), 'lat',lat[main.any(1)].min(),lat[main.any(1)].max(),'lon',lon[main.any(0)].min(),lon[main.any(0)].max())
np.save('mag/strong.npy',M); np.save('mag/main.npy',main)
Image.fromarray((M*120+main*135).astype(np.uint8)).resize((720,360),Image.NEAREST).save('mag/strong.png')
