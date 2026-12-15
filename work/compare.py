import json, statistics as st
from process import parse_imcce
DT=69.2/86400; U=lambda jd: round((jd-DT-2440587.5)*86400000)
P=json.load(open('imcce/parsed.json')); ms=P['ms']; iv=P['iv']
raw=json.load(open('raw.json'))
calc=[dict(kind=e['kind'],a=e['a'],b=e['b'],t1=U(e['t1']),t2=U(e['t2']),imp=e['imp'],tm=U(e['tm'])) for e in raw['mutual']]
pdf=[dict(kind=r['kind'],a=r['a'],b=r['b'],t1=U(r['t1']),dur=r['dur'],imp=r['imp'],dr=r['dr']) for r in parse_imcce()]
def match(A,B,tolf):
    pairs=[];usedB=set()
    for i,a in enumerate(A):
        best=None
        for j,b in enumerate(B):
            if j in usedB or a['kind']!=b['kind'] or a['a']!=b['a'] or a['b']!=b['b']: continue
            d=abs(a['t1']-b['t1'])
            if d<tolf(a) and (best is None or d<best[0]): best=(d,j)
        if best: usedB.add(best[1]); pairs.append((i,best[1]))
    return pairs
tol=lambda a: max(6*60000, 0.45*(a['t2']-a['t1']) if 't2' in a else 0)
# 1) MULTI-SAT vs IMCCE PDF 2026
p1=match(ms,pdf,tol)
d=[(ms[i]['t1']-pdf[j]['t1'])/60000 for i,j in p1]
print(f"MULTI-SAT ↔ PDF IMCCE 2026 : {len(p1)} appariés sur {len(pdf)} lignes PDF ; écart début médian {st.median(d):+.2f} min, max |{max(map(abs,d)):.2f}| min")
dimp=[ms[i]['imp']-pdf[j]['imp'] for i,j in p1]; print(f"   écart impact max {max(map(abs,dimp)):.3f}")
unm=[pdf[j] for j in range(len(pdf)) if j not in {b for _,b in p1}]
print("   lignes PDF absentes de MULTI-SAT :",len(unm), "dont devant le disque (D<0) :",sum(1 for r in unm if r['dr']<0))
for r in unm: print("     ",r['kind'],r['a'],r['b'],__import__('datetime').datetime.utcfromtimestamp(r['t1']/1000),'dur',r['dur'],'imp',r['imp'],'D',r['dr'])
# 2) MULTI-SAT vs calcul E5
p2=match(ms,calc,tol)
d2=[(ms[i]['t1']-calc[j]['t1'])/60000 for i,j in p2]
mid=[((ms[i]['t1']+ms[i]['t2'])/2-calc[j]['tm'])/60000 for i,j in p2]
print(f"MULTI-SAT ↔ calcul E5 : {len(p2)}/{len(ms)} appariés ; écart début médian {st.median(d2):+.2f} min, 90e pct |{sorted(map(abs,d2))[int(.9*len(d2))]:.2f}|, max |{max(map(abs,d2)):.2f}| ; écart milieu médian {st.median(mid):+.2f}, max |{max(map(abs,mid)):.2f}|")
ue=[calc[j] for j in range(len(calc)) if j not in {b for _,b in p2}]
um=[ms[i] for i in range(len(ms)) if i not in {a for a,_ in p2}]
print("   MULTI-SAT sans équivalent E5 :",len(um))
for r in um: print("     ",r['kind'],r['a'],r['b'],__import__('datetime').datetime.utcfromtimestamp(r['t1']/1000),'dur',r['dur'],'imp',r['imp'])
print("   E5 sans équivalent MULTI-SAT :",len(ue), " (impact > 0,95 :",sum(1 for r in ue if r['imp']>0.95),")")
# 3) transits
ct=[dict(kind=o['kind'],s=o['s'],t1=U(o['t1']),t2=U(o['t2'])) for o in raw['transits']]
lo=min(o['t1'] for o in ct); hi=max(o['t2'] for o in ct)
ivs=[o for o in iv if o['t1']>=lo-3600000 and o['t2']<=hi+3600000]
dd1=[];dd2=[];n=0
for o in ivs:
    c=min((c for c in ct if c['kind']==o['kind'] and c['s']==o['s']), key=lambda c:abs(c['t1']-o['t1']))
    if abs(c['t1']-o['t1'])<30*60000: n+=1; dd1.append((c['t1']-o['t1'])/60000); dd2.append((c['t2']-o['t2'])/60000)
print(f"Transits IMCCE ({len(ivs)} sur la saison) ↔ E5 ({len(ct)}) : {n} appariés ; écart début médian {st.median(dd1):+.2f} min, max |{max(map(abs,dd1)):.2f}| ; fin médian {st.median(dd2):+.2f}, max |{max(map(abs,dd2)):.2f}|")
for k in ('T','S'):
  for s in (1,2,3,4):
    x=[ (c-o) for c,o in []]
