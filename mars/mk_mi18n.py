# Assemble mars_i18n.json et vérifie que chaque texte M_() a sa traduction
import json,re
from mars_tr1 import T1
from mars_tr2 import H,LEG,LANGS,FOOT
from mars_tr3 import MM
keys=[]
for f in ['mars_layer.js','proto_build.py']:
    for m in re.finditer(r"M_\('((?:[^'\\]|\\.)*)'",open(f).read()):
        if m.group(1) not in keys: keys.append(m.group(1))
evs=json.load(open('mars_ev.json'))
import importlib
src=open('proto_build.py').read()
# noms d'événements après mise en forme (identique à proto_build)
for e in evs:
    n=e['n']
    if n.startswith('Phase maximale'): n='Phase maximale : angle de phase {0}°, {1} % éclairé, défaut {2}″'
    if n.startswith('Plus courte distance Terre'): n='Plus courte distance Terre–Mars ({0} ua, {1} millions de km)'
    if n not in keys: keys.append(n)
miss=[k for k in keys if k not in T1]; extra=[k for k in T1 if k not in keys]
print('manquants',miss); print('en trop',extra)
mt=set(re.findall(r'data-mt="(\w+)"',src)); print('data-mt sans traduction',mt-set(H))
out={}
for i,l in enumerate(LANGS):
    d={k:v[i] for k,v in T1.items() if v[i]!=k}
    for k,v in H.items(): d[k]=v[i]
    d['legend']=LEG[i]; d['mmeth']='\n'.join('<li>'+x+'</li>' for x in MM[l])
    assert len(MM[l])==16, l
    d['foot_m']=FOOT[l]
    out[l]=d
out['fr']={'foot_m':FOOT['fr']}
for k,v in T1.items(): assert len(v)==8,k
json.dump(out,open('mars_i18n.json','w',encoding='utf-8'),ensure_ascii=False)
print('ok',sum(len(v) for v in out.values()))
