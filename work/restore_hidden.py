# Masquage par Jupiter : seuls les phénomènes mutuels masqués ENTIÈREMENT sont retirés (décision du 19/12/2026).
# Ce script rétablit, depuis data.json (avant filtrage), ceux qui ne le sont qu'en partie, et calcule pour tous
# les phénomènes partiellement masqués l'intervalle masqué (hidA → hidB, ms UTC) pour l'avertissement.
import json, warnings; warnings.filterwarnings('ignore')
from engine import geo, sol, FLAT
DT=69.184/86400; jd=lambda ms: ms/86400000+2440587.5+DT
def behind(s,t): p=geo(t)[s-1]; return p[2]>0 and p[0]**2+(p[1]*FLAT)**2<1
def in_shadow(s,t): p=sol(t)[s-1]; return p[2]>0 and p[0]**2+(p[1]*FLAT)**2<1
def masked(e,ms):
    t=jd(ms); return behind(e['b'],t) or in_shadow(e['b'],t) or (e['k']=='EC' and in_shadow(e['a'],t))
d1=json.load(open('data.json')); d2=json.load(open('data2.json'))
have=[(e['a'],e['b'],e['k'],e['t1']) for e in d2['events'] if e['k'] in ('OC','EC')]
added=0
for e in d1['events']:
    if e['k'] not in ('OC','EC') or any(a==e['a'] and b==e['b'] and k==e['k'] and abs(t-e['t1'])<15*60000 for a,b,k,t in have): continue
    n=61; f=sum(masked(e,e['t1']+(e['t2']-e['t1'])*k/(n-1)) for k in range(n))/n
    if f>=0.999: continue
    for k in ('sun','jup','nightfrac','nightwin','alt'): e.pop(k,None)
    d2['events'].append(e); added+=1
part=0
for e in d2['events']:
    if e['k'] not in ('OC','EC'): continue
    n=121; T=[e['t1']+(e['t2']-e['t1'])*k/(n-1) for k in range(n)]; M=[masked(e,t) for t in T]
    if not any(M): e.pop('hidp',None); e.pop('hidw',None); e.pop('hidA',None); e.pop('hidB',None); continue
    i0=M.index(True); i1=n-1-M[::-1].index(True)
    e['hidp']=round(100*sum(M)/n); e['hidA']=int(T[i0]); e['hidB']=int(T[i1])
    t=jd(T[(i0+i1)//2]); bb=behind(e['b'],t); sb=in_shadow(e['b'],t)
    e['hidw']='derrière le globe' if bb else ("dans l'ombre de Jupiter" if sb else "satellite éclipsant dans l'ombre de Jupiter")
    part+=1
d2['events'].sort(key=lambda e:e['t1'])
for i,e in enumerate(d2['events']): e['id']=i
json.dump(d2,open('data2.json','w'),separators=(',',':'))
print('rétablis',added,'partiellement masqués',part)
