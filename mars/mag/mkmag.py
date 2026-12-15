# Texture « champ magnétique » : carte MGS MAG/ER (ΔBr/Δlat) classée sur sa palette, posée sur la carte de Mars en gris
from PIL import Image; import numpy as np, cv2, sys
from scipy import ndimage
im=Image.open(sys.argv[1]).convert('RGB').crop((42,27,829,421))
a=np.asarray(im.resize((1080,540),Image.LANCZOS)).astype(float)
P=np.array([(5,21,93),(0,111,165),(0,180,230),(255,228,47),(255,182,16),(254,119,39),(226,19,46),(98,18,20)],float)
d=((a[:,:,None,:]-P[None,None])**2).sum(-1)**0.5; k=d.argmin(-1); dm=d.min(-1)
hsv=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_RGB2HSV); S=hsv[...,1]; V=hsv[...,2]
ok=(S>110)&(dm<50)&(V>85)
L=np.where(ok,k+1,0)
unknown=(~ok)&~((S<=60)&(V>=95)&(V<=215))
idx=ndimage.distance_transform_edt(unknown,return_distances=False,return_indices=True)
L=L[idx[0],idx[1]]; L=ndimage.median_filter(L,size=5)
L=np.asarray(Image.fromarray(L.astype(np.uint8)).resize((720,360),Image.NEAREST))
base=np.asarray(Image.open('/tmp/mtex/mars.png').convert('L').resize((720,360),Image.LANCZOS)).astype(np.float32)
base=np.roll(base,-360,axis=1)
g=(base/255*150+45)[...,None].repeat(3,2)
col=np.vstack([[0,0,0],P])[L]; al=(L>0)[...,None]*0.8; shade=(base/255*0.5+0.6)[...,None]
out=(g*(1-al)+col*shade*al).clip(0,255).astype(np.uint8)
Image.fromarray(out).resize((1080,540)).save('mag/check.png')
Image.fromarray(np.roll(out,360,axis=1)).save('mag/mars_mag.png',optimize=True)
