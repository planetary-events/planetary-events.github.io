import json, datetime as dt
from parse_imcce import parse_events
ev=parse_events('imcce/ev2026.txt')+parse_events('imcce/ev2027.txt')
# intervalles d'invisibilité par satellite : OC D->R (derrière le globe), EC D->R (dans l'ombre)
hid=[]; op={}
for e in ev:
    if e['k'] not in ('OC','EC'): continue
    key=(e['k'],e['s'])
    if e['p']=='D': op[key]=e['t']
    elif e['p']=='R':
        if key in op: hid.append(dict(k=e['k'],s=e['s'],t1=op.pop(key),t2=e['t']))
        else:  # disparition non listée (ex. EC D masquée par OC) : on remonte au plus 4 h
            hid.append(dict(k=e['k'],s=e['s'],t1=e['t']-4*3600000,t2=e['t'],guess=1))
# un satellite qui disparaît derrière le globe (OC D) puis réapparaît de l'ombre (EC R) : couvrir le tout
hid2=[]
for e in ev:
    pass
def H(s,t):
    return [h for h in hid if h['s']==s and h['t1']<=t<=h['t2']]
def f(t): return dt.datetime.utcfromtimestamp(t/1000).strftime('%d/%m %H:%M')
d=json.load(open('data2.json'))
for e in d['events']:
    if e['k'] not in ('OC','EC'): continue
    if not (dt.datetime(2026,12,2,12)<=dt.datetime.utcfromtimestamp(e['t1']/1000)<=dt.datetime(2026,12,3,12)): continue
    tb=[H(e['b'],t) for t in (e['t1'],e['tm'],e['t2'])]; ta=[H(e['a'],t) for t in (e['t1'],e['tm'],e['t2'])]
    print(e['k'],e['a'],'→',e['b'],f(e['t1']),'-',f(e['t2']),'TU','| cible cachée:',[ [h['k'] for h in x] for x in tb],'| source cachée:',[[h['k'] for h in x] for x in ta])
print('--- phénomènes classiques IMCCE du 2/12 12h au 3/12 12h TU')
for e in ev:
    if dt.datetime(2026,12,2,12)<=dt.datetime.utcfromtimestamp(e['t']/1000)<=dt.datetime(2026,12,3,12) and e['k'] in('OC','EC'):
        print(' ',f(e['t']),['','I','II','III','IV'][e['s']],e['k'],e['p'])
