import json, datetime as dt, warnings
warnings.filterwarnings('ignore')
from parse_imcce import parse_events
ev=parse_events('imcce/ev2026.txt')+parse_events('imcce/ev2027.txt')
# périodes d'invisibilité par satellite (derrière le globe OU dans l'ombre de Jupiter), machine à états
hid={s:[] for s in (1,2,3,4)}; state={s:None for s in (1,2,3,4)}
shadow={s:[] for s in (1,2,3,4)}; sst={s:None for s in (1,2,3,4)}
for e in ev:
    if e['k'] not in ('OC','EC'): continue
    s=e['s']
    if e['p']=='D' and state[s] is None: state[s]=e['t']
    elif e['p']=='R' and state[s] is not None: hid[s].append((state[s],e['t'])); state[s]=None
    if e['k']=='EC':
        if e['p']=='D': sst[s]=e['t']
        elif e['p']=='R' and sst[s] is not None: shadow[s].append((sst[s],e['t'])); sst[s]=None
# ombre de Jupiter : si l'entrée est listée mais la sortie masquée par le globe, l'ombre dure jusqu'à la fin de l'invisibilité
for s in (1,2,3,4):
    for (a,b) in hid[s]:
        if any(a<=x<b for x,_ in [(t['t'],0) for t in ev if t['s']==s and t['k']=='EC' and t['p']=='D']) and not any(a<=x<=b for x,y in shadow[s]):
            shadow[s].append((a,b))
def inside(lst,t): return any(a<=t<=b for a,b in lst)
def frac(lst,t1,t2,n=40):
    return sum(inside(lst,t1+(t2-t1)*k/(n-1)) for k in range(n))/n
F=lambda t: (dt.datetime.utcfromtimestamp(t/1000)+dt.timedelta(hours=1)).strftime('%d/%m/%Y %H:%M')
d=json.load(open('data2.json'))
keep=[]; removed=[]; partial=[]
NAMES={1:'Io',2:'Europe',3:'Ganymède',4:'Callisto'}
for e in d['events']:
    if e['k'] in ('OC','EC'):
        ft=frac(hid[e['b']],e['t1'],e['t2'])          # cible invisible
        fs=frac(shadow[e['a']],e['t1'],e['t2']) if e['k']=='EC' else 0   # satellite éclipsant dans l'ombre de Jupiter : pas d'ombre projetée
        f=max(ft,fs)
        why='cible cachée' if ft>=fs else "satellite éclipsant dans l'ombre de Jupiter"
        if f>=0.5:
            removed.append((e,round(f*100),why)); continue
        if f>0:
            e['hidp']=round(f*100); e['hidw']=why; partial.append((e,round(f*100),why))
    keep.append(e)
for i,e in enumerate(keep): e['id']=i
d['events']=keep
json.dump(d,open('data2.json','w'),separators=(',',':'))
print('retirés :',len(removed),' partiels conservés :',len(partial))
for e,f,w in removed: print('  -',F(e['t1']),'(BE)',NAMES[e['a']],'éclipse' if e['k']=='EC' else 'occulte',NAMES[e['b']],f'{f}% masqué',w)
print('partiels :')
for e,f,w in partial: print('  ~',F(e['t1']),NAMES[e['a']],e['k'],NAMES[e['b']],f'{f}%',w)
