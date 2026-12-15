# Carte du champ magnétique (ΔBr, MGS MAG/ER, Connerney et al. 2005) à partir des données NASA : texture + zones fortes
import numpy as np, sys
from PIL import Image
from scipy import ndimage
a=np.frombuffer(open(sys.argv[1],'rb').read(),'<f4').reshape(180,360)[::-1]   # ligne 0 = nord, colonne 0 = 0° E
# texture lissée 720x360
big=ndimage.zoom(np.hstack([a[:,-2:],a,a[:,:2]]),2,order=3)[:,4:-4]
B=[-1e9,-10,-3,-1,-0.3,0.3,1,3,10,1e9]
P=np.array([(10,25,100),(0,95,165),(0,150,215),(90,195,240),(0,0,0),(255,232,80),(255,186,30),(250,118,40),(222,28,48)],float)
cls=np.digitize(big,B[1:-1]); col=P[cls]; al=(np.abs(big)>=0.3)[...,None]*0.82
base=np.asarray(Image.open('/tmp/mtex/mars.png').convert('L').resize((720,360),Image.LANCZOS)).astype(np.float32)
base=np.roll(base,-360,axis=1)
g=(base/255*150+45)[...,None].repeat(3,2); shade=(base/255*0.5+0.6)[...,None]
out=(g*(1-al)+col*shade*al).clip(0,255).astype(np.uint8)
Image.fromarray(out).resize((1080,540)).save('magdata/check.png')
Image.fromarray(np.roll(out,360,axis=1)).save('mag/mars_mag.png',optimize=True)
# zones fortes : |ΔBr| ≥ 3 nT, lissage léger
S1=ndimage.uniform_filter((np.abs(a)>=3).astype(float),size=3,mode='wrap'); M=S1>=0.5
lat=89.5-np.arange(180); lon=0.5+np.arange(360)
lab,n=ndimage.label(M); box=np.zeros_like(M); box[np.ix_(lat<=-20,(lon>=120)&(lon<=250))]=True
keep=[i for i in set(np.unique(lab[box&M]))-{0} if (lab==i).sum()>=40]
main=np.isin(lab,keep)&box
print('fort',M.sum(),'principale',main.sum())
np.save('mag/strong.npy',M); np.save('mag/main.npy',main)
Image.fromarray((M*120+main*135).astype(np.uint8)).resize((720,360),Image.NEAREST).save('magdata/strong.png')
