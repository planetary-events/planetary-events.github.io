import json, datetime as dt, warnings
warnings.filterwarnings('ignore')
from engine import geo, sol, FLAT
DT=69.2/86400
jd=lambda ms: ms/86400000+2440587.5+DT
def behind(s,t):  # caché derrière le globe (vue terrestre)
    p=geo(t)[s-1]; return p[2]>0 and p[0]**2+(p[1]*FLAT)**2<1
def in_shadow(s,t):  # dans l'ombre de Jupiter
    p=sol(t)[s-1]; return p[2]>0 and p[0]**2+(p[1]*FLAT)**2<1
def frac(fn,s,t1,t2,n=25):
    return sum(fn(s,jd(t1+(t2-t1)*k/(n-1))) for k in range(n))/n
F=lambda t: (dt.datetime.utcfromtimestamp(t/1000)+dt.timedelta(hours=1)).strftime('%d/%m/%Y %H:%M')
NAMES={1:'Io',2:'Europe',3:'Ganymède',4:'Callisto'}
d=json.load(open('data2.json'))
keep=[];removed=[];partial=[]
for e in d['events']:
    if e['k'] in ('OC','EC'):
        fb=frac(behind,e['b'],e['t1'],e['t2']); fsh=frac(in_shadow,e['b'],e['t1'],e['t2'])
        ft=max(fb,fsh)  # approx : la plupart du temps une seule cause
        fa=frac(in_shadow,e['a'],e['t1'],e['t2']) if e['k']=='EC' else 0
        f=max(ft,fa)
        why=('derrière le globe' if fb>=fsh else "dans l'ombre de Jupiter") if ft>=fa else "satellite éclipsant dans l'ombre de Jupiter"
        if f>=0.5: removed.append((e,round(f*100),why)); continue
        if f>0: e['hidp']=round(f*100); e['hidw']=why; partial.append((e,round(f*100),why))
    keep.append(e)
for i,e in enumerate(keep): e['id']=i
d['events']=keep
json.dump(d,open('data2.json','w'),separators=(',',':'))
print('retirés :',len(removed),' partiels conservés :',len(partial))
for e,f,w in removed: print('  -',F(e['t1']),NAMES[e['a']],'éclipse' if e['k']=='EC' else 'occulte',NAMES[e['b']],f'{f}%',w)
print('partiels :')
for e,f,w in partial: print('  ~',F(e['t1']),NAMES[e['a']],'éclipse' if e['k']=='EC' else 'occulte',NAMES[e['b']],f'{f}%',w)
