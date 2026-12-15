import json, datetime as dt
from parse_imcce import parse_events
ev=parse_events('imcce/ev2026.txt')+parse_events('imcce/ev2027.txt')
lo=dt.datetime(2026,5,9).timestamp()*1000; hi=dt.datetime(2027,8,14).timestamp()*1000
rows=[]
for s in (1,2,3,4):
    E=[e for e in ev if e['s']==s and e['k']=='EC' and lo<=e['t']<=hi]
    i=0
    while i<len(E):
        e=E[i]
        if e['p']=='D' and i+1<len(E) and E[i+1]['p']=='R' and E[i+1]['t']-e['t']<5.5*3600000:
            rows.append([s,e['t'],E[i+1]['t']]); i+=2; continue
        rows.append([s,e['t'] if e['p']=='D' else None, e['t'] if e['p']=='R' else None]); i+=1
rows.sort(key=lambda r: r[1] or r[2])
d=json.load(open('data2.json')); d['je']=rows
json.dump(d,open('data2.json','w'),separators=(',',':'))
from collections import Counter
print(len(rows), Counter((r[0], 'D+R' if r[1] and r[2] else ('D' if r[1] else 'R')) for r in rows))
