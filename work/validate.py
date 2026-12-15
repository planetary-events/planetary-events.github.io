import sys, time
from engine import *
from pymeeus.Epoch import Epoch
def jd_of(s):
    d,t=s.split()
    y,m,dd=map(int,d.split('-')); hh,mm,ss=t.split(':')
    return Epoch(y,m,dd+(int(hh)+int(mm)/60+float(ss)/3600)/24).jde()
rows=[]
for L in open('imcce2026.txt'):
    p=L.split(); rows.append(dict(t1=jd_of(p[0]+' '+p[1]),dur=float(p[2]),a=int(p[3])-500,k=p[4][:2].replace('É','E'),sub=p[4][3],b=int(p[5])-500,imp=float(p[6]),raw=L.strip()))
j0=Epoch(2026,10,1).jde(); j1=Epoch(2026,10,11).jde()
t=time.time(); ev=find_mutual(j0,j1); print('calc',time.time()-t,'s', len(ev))
ref=[r for r in rows if j0<=r['t1']<j1]
print('imcce',len(ref))
used=set()
for r in ref:
    best=None
    for n,e in enumerate(ev):
        if e['kind']==r['k'] and e['a']==r['a'] and e['b']==r['b'] and abs(e['t1']-r['t1'])<0.02:
            best=(n,e)
    if best:
        used.add(best[0]); e=best[1]
        print(f"{r['raw'][:40]:40s} dt1={(e['t1']-r['t1'])*1440:+6.2f}min dur={(e['t2']-e['t1'])*1440:6.2f}/{r['dur']:6.2f} imp={e['imp']:.3f}/{r['imp']:.3f} {e['sub']}/{r['sub']} df={e['df']*100:4.0f}")
    else: print('MISSING', r['raw'])
for n,e in enumerate(ev):
    if n not in used: print('EXTRA',e['kind'],e['a'],e['b'],Epoch(e['t1']).get_full_date(), round(e['imp'],3))
