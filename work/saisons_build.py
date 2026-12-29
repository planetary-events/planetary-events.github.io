# Saisons de Jupiter (2016-2035) : un fichier par saison, à partir des phénomènes de l'IMCCE (service SSP / Opale,
# https://opale.imcce.fr/api/v1/phenomena/satellites/599, réponses brutes dans imcce/raw_*.json, échelle UTC).
# Format compact (temps en dixièmes de seconde depuis T0, instants au CENTRE du satellite = premier contact + durée/2,
# comme dans data2.json ; durées en minutes) :
#   tr : [sh, s, c1, c2, d1, d2]          transit (sh=0) ou ombre (sh=1) d'un satellite galiléen
#   je : [s, cD|null, cR|null, dD, dR]    éclipse par Jupiter (null = bout caché derrière le disque)
#   mu : [type, A, B, début, fin, maxi, chute]  phénomènes mutuels (pour plus tard)
import json, glob, datetime as dt, os, sys
RAW = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/imcce'
DATE = sys.argv[2] if len(sys.argv) > 2 else dt.date.fromtimestamp(os.path.getmtime(sorted(glob.glob(os.path.join(RAW, 'raw_*.json')))[0])).isoformat()   # date de récupération des données IMCCE
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'saisons')
CONJ = ['2015-08-26','2016-09-26','2017-10-27','2018-11-26','2019-12-28','2021-01-29','2022-03-06','2023-04-12','2024-05-19','2025-06-25','2026-07-30','2027-08-31','2028-10-01','2029-10-31','2030-12-01','2032-01-01','2033-02-03','2034-03-11','2035-04-17','2036-05-23']
EP = dt.datetime(1970, 1, 1)
def ms(s): return int(round((dt.datetime.fromisoformat(s) - EP).total_seconds() * 1000))
C = [ms(c + 'T00:00:00') for c in CONJ]; DAY = 86400000
def label(i):
    y1 = dt.datetime.utcfromtimestamp((C[i] + 30 * DAY) / 1000).year; y2 = dt.datetime.utcfromtimestamp((C[i + 1] - 30 * DAY) / 1000).year
    return str(y1) if y1 == y2 else f'{y1}-{y2}'
ev = {}
for f in sorted(glob.glob(os.path.join(RAW, 'raw_*.json'))):
    for e in json.load(open(f))['response']['data']:
        b = e['events']['begin']['date']; key = (e['type'], e['subType'], e['eclipsingBody'], e['eclipsedBody'], b); ev[key] = e
ev = sorted(ev.values(), key=lambda e: e['events']['begin']['date'])
print(len(ev), 'phénomènes IMCCE')
GAL = (501, 502, 503, 504)
def cen(e): return ms(e['events']['begin']['date']) + e['duration'] * 30000
tr, je, mu = [], [], []
open_tr = {}; open_je = {}
for e in ev:
    T, S, A, B = e['type'], e['subType'], e['eclipsingBody'], e['eclipsedBody']
    if e.get('mutualPhenomena'):
        if A in GAL and B in GAL: mu.append([T[:2].upper() + ('' if not S else ':' + S[:1]), A - 500, B - 500, ms(e['events']['begin']['date']), ms(e['events']['end']['date']), ms(e['events']['greatest']['date']), e.get('dropNormalizedFlux')])
        continue
    if T in ('Transit', 'Shadow') and B == 599 and A in GAL:
        sh = 1 if T == 'Shadow' else 0; k = (sh, A)
        if S == 'Ingress': open_tr[k] = e
        elif S == 'Egress' and k in open_tr:
            i = open_tr.pop(k); c1, c2 = cen(i), cen(e)
            if 0 < c2 - c1 < 8 * 3600000: tr.append([sh, A - 500, c1, c2, i['duration'], e['duration']])
    elif T == 'Eclipse' and A == 599 and B in GAL:
        s = B - 500
        if S == 'Disappearance':
            if s in open_je: d = open_je.pop(s); je.append([s, cen(d), None, d['duration'], None])
            open_je[s] = e
        elif S == 'Reappearance':
            d = open_je.pop(s, None)
            if d and 0 < cen(e) - cen(d) < 7 * 3600000: je.append([s, cen(d), cen(e), d['duration'], e['duration']])
            else:
                if d: je.append([s, cen(d), None, d['duration'], None])
                je.append([s, None, cen(e), None, e['duration']])
for s, d in open_je.items(): je.append([s, cen(d), None, d['duration'], None])
je.sort(key=lambda r: r[1] if r[1] is not None else r[2])
os.makedirs(OUT, exist_ok=True); idx = []
lo = ms(ev[0]['events']['begin']['date']); hi = ms(ev[-1]['events']['begin']['date'])
for i in range(len(C) - 1):
    a, b = C[i] - 3 * DAY, C[i + 1] + 3 * DAY
    if a < lo or b > hi: print('saison incomplète ignorée', label(i)); continue
    T0 = C[i] - 3 * DAY; q = lambda t: None if t is None else int(round((t - T0) / 100))
    R = lambda d: None if d is None else round(d, 2)
    o = {'saison': label(i), 'date': DATE, 'T0': T0, 'A': C[i], 'B': C[i + 1], 'src': 'IMCCE SSP (INPOP19A / NOE-5-2021), UTC',
         'tr': [[r[0], r[1], q(r[2]), q(r[3]), R(r[4]), R(r[5])] for r in tr if a <= r[2] < b],
         'je': [[r[0], q(r[1]), q(r[2]), R(r[3]), R(r[4])] for r in je if a <= (r[1] if r[1] is not None else r[2]) < b],
         'mu': [[r[0], r[1], r[2], q(r[3]), q(r[4]), q(r[5]), r[6]] for r in mu if a <= r[3] < b]}
    fn = os.path.join(OUT, f'jupiter-{label(i)}.json'); json.dump(o, open(fn, 'w'), separators=(',', ':'))
    idx.append(label(i)); print(label(i), len(o['tr']), 'transits/ombres', len(o['je']), 'éclipses', len(o['mu']), 'mutuels', os.path.getsize(fn) // 1024, 'Ko')
json.dump(idx, open(os.path.join(OUT, 'index.json'), 'w'))
