# Heures du SSP de l'IMCCE (premier contact, UTC, à la milliseconde) pour la saison 2026-2027.
# Dans data2.json on garde les instants au CENTRE du satellite (début + durée/2) : la géométrie des animations
# (bords du disque, bord de l'ombre) en dépend ; l'affichage reprend le premier contact = centre − durée/2.
# Après intégration : la page cale automatiquement le dessin des éclipses par Jupiter sur ces instants (jeWarp, 08-application.js) ;
# le test « 6. Éclipses » de tests/run_tests.py vérifie que chaque premier contact et chaque fin tombent à 1 s près.
import json, csv, datetime as dt, statistics as st
EP=dt.datetime(1970,1,1)
def ms(s): return int((dt.datetime.fromisoformat(s)-EP).total_seconds()*1000)
R=[]
for f in ('ssp/ssp_2026.csv','ssp/ssp_2027.csv'):
    for L in open(f,encoding='utf-8'):
        if L.startswith('#') or L.startswith('Date') or not L.strip(): continue
        c=L.strip().split(';'); body=c[2] or c[4]
        if body not in ('501','502','503','504') or c[3] not in ('OC.D','OC.F','ÉC.D','ÉC.F','PA.D','PA.F','OM.D','OM.F'): continue
        R.append(dict(s=int(body)-500,k=c[3],t=ms(c[0]),d=float(c[1])))
R=sorted({(r['s'],r['k'],r['t']):r for r in R}.values(),key=lambda r:r['t'])
print(len(R),'phénomènes classiques')
d=json.load(open('data2.json'))
def find(s,k,t,lim=8*60000):
    best=None
    for r in R:
        if r['s']==s and r['k']==k:
            c=r['t']+r['d']*30000
            if abs(c-t)<lim and (best is None or abs(c-t)<abs(best[0]-t)): best=(c,r['d'])
    return best
lo=min(r['t'] for r in R); hi=max(r['t'] for r in R)
dif=[]; trd=[]; n=0
for row in d['tr']:
    K=('OM' if row[0] else 'PA'); a=find(row[1],K+'.D',row[2]); b=find(row[1],K+'.F',row[3])
    if a: dif.append((a[0]-row[2])/60000); row[2]=int(round(a[0])); n+=1
    if b: dif.append((b[0]-row[3])/60000); row[3]=int(round(b[0])); n+=1
    trd.append([a[1] if a else None, b[1] if b else None])
jed=[]
for row in d['je']:
    a=find(row[0],'ÉC.D',row[1]) if row[1] else None; b=find(row[0],'ÉC.F',row[2]) if row[2] else None
    if a: dif.append((a[0]-row[1])/60000); row[1]=int(round(a[0])); n+=1
    if b: dif.append((b[0]-row[2])/60000); row[2]=int(round(b[0])); n+=1
    jed.append([a[1] if a else None, b[1] if b else None])
d['trd']=trd; d['jed']=jed
# durées typiques (minutes) par satellite et type, pour les phénomènes hors saison calculés par la page
typ={}
for s in (1,2,3,4):
    for k in ('PA','OM','ÉC','OC'):
        v=[r['d'] for r in R if r['s']==s and r['k'].startswith(k)]
        if v: typ[f'{k}{s}']=round(st.median(v),2)
d['durt']=typ
print('instants remplacés',n,'écart centre SSP − ancien : moyenne %.2f min, max %.2f'%(st.mean(dif),max(abs(x) for x in dif)))
print('durées typiques',typ)
json.dump(d,open('data2.json','w'),separators=(',',':'))
