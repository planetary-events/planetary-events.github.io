import json, datetime as dt
from engine import geo, FLAT
DT=69.2/86400; U=lambda jd: round((jd-DT-2440587.5)*86400000)
P=json.load(open('imcce/parsed.json')); ms=P['ms']
raw=json.load(open('raw.json'))
def near(e):
    return [m for m in ms if m['kind']==e['kind'] and m['a']==e['a'] and m['b']==e['b'] and abs(m['t1']-U(e['t1']))<2*3600000]
cats={}
for e in raw['mutual']:
    if near(e): continue
    P_=geo(e['tm'])[e['b']-1]; rl=(P_[0]**2+(P_[1]*FLAT)**2)**.5
    where='devant le disque' if rl<1 and P_[2]<0 else ('derrière le disque' if rl<1 else ('à moins de 0,3 R du bord' if rl<1.3 else 'loin du disque'))
    cats.setdefault(where,[]).append(e)
for k,v in cats.items():
    print(k,len(v),' impacts :',sorted(round(e['imp'],2) for e in v))
# 7 MULTI-SAT sans équivalent : y a-t-il un E5 proche (même couple) ?
for m in [m for m in ms]:
    c=[e for e in raw['mutual'] if e['kind']==m['kind'] and e['a']==m['a'] and e['b']==m['b'] and abs(U(e['t1'])-m['t1'])<90*60000]
    if not c: continue
    best=min(c,key=lambda e:abs(U(e['t1'])-m['t1']))
    d=(U(best['t1'])-m['t1'])/60000
    if abs(d)>6 and abs(d)>0.45*m['dur']: print('MS',m['kind'],m['a'],m['b'],dt.datetime.utcfromtimestamp(m['t1']/1000),'dur',m['dur'],'→ E5 début écart',round(d,1),'min, dur E5',round((best['t2']-best['t1'])*1440,1))
