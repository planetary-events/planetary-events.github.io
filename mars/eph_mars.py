import json, numpy as np
from skyfield.api import load
from skyfield_data import get_skyfield_data_path
ts=load.timescale(builtin=True); eph=load(get_skyfield_data_path()+'/de421.bsp')
earth,sun,mars=eph['earth'],eph['sun'],eph['mars barycenter']
R=np.pi/180; RM=3396.19; RP=3376.20; AU=149597870.7
t0=ts.utc(2026,10,1); t1=ts.utc(2027,7,1)
STEP=2/24
jd=np.arange(t0.tt,t1.tt,STEP); t=ts.tt_jd(jd)
o=earth.at(t)
am=o.observe(mars).apparent(); asn=o.observe(sun).apparent()
ra,dec,dist=am.radec(epoch='date'); sra,sdec,sd=asn.radec(epoch='date')
# vecteurs ICRF (géométriques au moment de l'émission) pour la géométrie
pm=o.observe(mars).position.au          # Terre -> Mars (astrométrique), 3xN
lt=np.linalg.norm(pm,axis=0)*AU/299792.458/86400
tm=ts.tt_jd(jd-lt)
ps=(mars.at(tm).observe(sun)).position.au   # Mars -> Soleil (approx. au temps d'émission)
e=-pm/np.linalg.norm(pm,axis=0)            # Mars -> Terre
s=ps/np.linalg.norm(ps,axis=0)
d=(jd-lt)-2451545.0; T=d/36525
# IAU 2000 (Mars)
# IAU 2015 (Archinal et al. 2018), avec termes périodiques
sn=lambda a,b: np.sin((a+b*T)*R); cs=lambda a,b: np.cos((a+b*T)*R)
a0=(317.269202-0.10927547*T+0.000068*sn(198.991226,19139.4819985)+0.000238*sn(226.292679,38280.8511281)+0.000052*sn(249.663391,57420.7251593)+0.000009*sn(266.183510,76560.6367950)+0.419057*sn(79.398797,0.5042615))*R
d0=(54.432516-0.05827105*T+0.000051*cs(122.433576,19139.9407476)+0.000141*cs(43.058401,38280.8753272)+0.000031*cs(57.663379,57420.7517205)+0.000005*cs(79.476401,76560.6495004)+1.591274*cs(166.325722,0.5042615))*R
W=((176.049863+350.891982443297*d+0.000145*sn(129.071773,19140.0328244)+0.000157*sn(36.352167,38281.0473591)+0.000040*sn(56.668646,57420.9295360)+0.000001*sn(67.364003,76560.2552215)+0.000001*sn(104.792680,95700.4387578)+0.584542*sn(95.391654,0.5042615))%360)*R
Z=np.array([np.cos(d0)*np.cos(a0),np.cos(d0)*np.sin(a0),np.sin(d0)])
N=np.array([-np.sin(a0),np.cos(a0),np.zeros_like(a0)])
ZxN=np.cross(Z.T,N.T).T
X=np.cos(W)*N+np.sin(W)*ZxN; Y=np.cross(Z.T,X.T).T
def sub(v):
    x=(v*X).sum(0); y=(v*Y).sum(0); z=(v*Z).sum(0)
    latc=np.arcsin(np.clip(z,-1,1)); lat=np.degrees(np.arctan(np.tan(latc)*(RM/RP)**2)); lonE=np.degrees(np.arctan2(y,x))%360   # latitude planétodésique (comme JPL Horizons)
    return lat,(360-lonE)%360
De,CM=sub(e); Ds,SSL=sub(s)
i=np.degrees(np.arccos(np.clip((e*s).sum(0),-1,1)))
k=(1+np.cos(i*R))/2
Dsec=2*RM/(dist.au*AU)*206264.806
q=Dsec*(1-k)
# angle de position du pôle nord (de la direction de Mars) et du limbe éclairé
rai,deci,_=am.radec(); A=rai.radians; Dd=deci.radians   # repère ICRF, comme le pôle
nE=np.array([-np.sin(A),np.cos(A),0*A]); nN=np.array([-np.sin(Dd)*np.cos(A),-np.sin(Dd)*np.sin(A),np.cos(Dd)])
P=np.degrees(np.arctan2((Z*nE).sum(0),(Z*nN).sum(0)))%360
chi=np.degrees(np.arctan2((s*nE).sum(0),(s*nN).sum(0)))%360   # direction du Soleil vu depuis Mars, projetée
r=np.linalg.norm(ps,axis=0)
mag=-1.601+5*np.log10(r*dist.au)+0.02267*i-0.0001302*i*i
# Ls (Allison & McEwen 2000)
dt=jd-2451545.0
M=(19.3871+0.52402073*dt)*R; afms=270.3871+0.524038496*dt
nu_M=(10.691+3e-7*dt)*np.sin(M)+0.623*np.sin(2*M)+0.050*np.sin(3*M)+0.005*np.sin(4*M)+0.0005*np.sin(5*M)
Ls=(afms+nu_M)%360
# heure locale martienne au point sub-terrestre (12 h = midi) : >12 → après-midi/soir, <12 → matin
LT=(12+((SSL-CM+540)%360-180)/15)%24
ms=np.round((jd-2440587.5-69.2/86400)*86400000).astype(np.int64)
rd=lambda a,n: [round(float(x),n) for x in a]
out=dict(t0=int(ms[0]),step=int(STEP*86400000),n=len(ms),
 ra=rd(ra._degrees,4),dec=rd(dec.degrees,4),sra=rd(sra._degrees,4),sdec=rd(sdec.degrees,4),
 dist=rd(dist.au,6),D=rd(Dsec,3),i=rd(i,3),k=rd(k,5),q=rd(q,3),P=rd(P,2),De=rd(De,3),Ds=rd(Ds,3),
 CM=rd(CM,2),SSL=rd(SSL,2),chi=rd(chi,2),mag=rd(mag,2),Ls=rd(Ls,3),LT=rd(LT,3),r=rd(r,5))
json.dump(out,open('mars_eph.json','w'),separators=(',',':'))
import os; print(len(ms),os.path.getsize('mars_eph.json'))
# contrôles
for lab,ix in [('opp?',int(np.argmin(np.abs(((ra._degrees-sra._degrees+180)%360)-360+0)))),]: pass
el=np.abs(((ra._degrees-sra._degrees+540)%360)-180)
io=int(np.argmax(el)); idm=int(np.argmin(dist.au))
from datetime import datetime,timezone
f=lambda j: datetime.fromtimestamp(ms[j]/1000,timezone.utc).strftime('%Y-%m-%d %H:%M')
print('opposition (élong max)',f(io),'D',Dsec[io].round(2),'mag',mag[io].round(2),'De',De[io].round(1),'Ls',Ls[io].round(1),'i',i[io].round(2))
print('plus proche',f(idm),dist.au[idm].round(4),'D',Dsec[idm].round(2))
for d_ in ['2026-12-09','2027-01-01','2027-02-19','2027-04-01']:
  j=int(np.argmin(np.abs(ms-datetime.fromisoformat(d_+'T00:00+00:00').timestamp()*1000)))
  print(d_,'D',Dsec[j].round(2),'k',k[j].round(3),'q',q[j].round(2),'i',i[j].round(1),'P',P[j].round(1),'De',De[j].round(1),'CM',CM[j].round(1),'Ls',Ls[j].round(1),'LT',LT[j].round(1),'chi',chi[j].round(0),'mag',mag[j].round(2))
