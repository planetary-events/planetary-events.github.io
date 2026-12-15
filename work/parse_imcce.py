import re, json, datetime as dt
SAT={'I':1,'II':2,'III':3,'IV':4}
EPOCH=dt.datetime(1970,1,1)
def ms_of(d): return int((d-EPOCH).total_seconds()*1000)

def parse_multisat(path):
    out=[]
    for L in open(path,encoding='utf-8'):
        m=re.match(r'^(\d{4})\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d)([EO])(\d)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+(-?[\d.]+)\s*(-?[\d.]+)?\s*:',L)
        if not m: continue
        g=m.groups()
        y,mo,d=int(g[0]),int(g[1]),int(g[2])
        b=dt.datetime(y,mo,d)+dt.timedelta(hours=int(g[3]),minutes=int(g[4]),seconds=int(g[5]))
        e=dt.datetime(y,mo,d)+dt.timedelta(hours=int(g[6]),minutes=int(g[7]),seconds=int(g[8]))
        if e<b: e+=dt.timedelta(days=1)
        out.append(dict(t1=ms_of(b),t2=ms_of(e),a=int(g[9]),kind='EC' if g[10]=='E' else 'OC',b=int(g[11]),
            dur=float(g[12]),imp=float(g[13]),mag=float(g[14]),dm=float(g[15]),limb=float(g[16]),dist=float(g[17]) if g[17] else None))
    return out

def parse_events(path):
    ev=[]
    for L in open(path,encoding='utf-8'):
        if not re.match(r'^\d\d[ \d]\d',L): continue
        yy=int(L[0:2]); mo=int(L[2:4])
        for m in re.finditer(r'(I|II|III|IV) (SH|TR|EC|OC) ([IEDR])',L):
            s=m.start()
            # remonter : champ satellite aligné à droite sur 5 car., heure HHMM 4 car., jour 2 car.
            satf_start=s-(5-len(m.group(1)))
            tm=L[satf_start-4:satf_start]; day=L[satf_start-7:satf_start-5]
            hh=int(tm[0:2].strip() or 0); mm=int(tm[2:4].strip() or 0); dd=int(day.strip())
            t=dt.datetime(2000+yy,mo,1)+dt.timedelta(days=dd-1,hours=hh,minutes=mm)
            ev.append(dict(t=ms_of(t),s=SAT[m.group(1)],k=m.group(2),p=m.group(3)))
    ev.sort(key=lambda e:e['t'])
    return ev

def intervals(ev):
    out=[]; openi={}
    for e in ev:
        if e['k'] not in ('TR','SH'): continue
        key=(e['k'],e['s'])
        if e['p']=='I': openi[key]=e['t']
        elif e['p']=='E' and key in openi:
            out.append(dict(kind='T' if e['k']=='TR' else 'S',s=e['s'],t1=openi.pop(key),t2=e['t']))
    return out

if __name__=='__main__':
    ms=parse_multisat('imcce/multisat.txt')
    print('multisat',len(ms), ms[0], ms[-1])
    ev=parse_events('imcce/ev2026.txt')+parse_events('imcce/ev2027.txt')
    from collections import Counter
    print('events',len(ev),Counter((e['k'],e['p']) for e in ev))
    iv=intervals(ev)
    print('intervals',len(iv),Counter((i['kind'],i['s']) for i in iv))
    durs={}
    for i in iv: durs.setdefault((i['kind'],i['s']),[]).append((i['t2']-i['t1'])/60000)
    for k,v in sorted(durs.items()): print(k, 'dur min/max', round(min(v)), round(max(v)))
    json.dump(dict(ms=ms,iv=iv),open('imcce/parsed.json','w'))
