import math, json, sys
from multiprocessing import Pool
from pymeeus.Epoch import Epoch
from engine import *

STEP = 10/1440

def transits(jd0, jd1):
    n = int((jd1-jd0)/STEP)+1
    grid = [jd0+k*STEP for k in range(n)]
    out = []
    for kind, F in (("T", geo), ("S", sol)):
        for i in range(1,5):
            f = lambda t: (F(t)[i-1][0]**2 + (F(t)[i-1][1]*FLAT)**2 - 1.0) if F(t)[i-1][2] < 0 else 1.0
            v = [f(t) for t in grid]
            for k in range(1,n):
                if v[k-1] >= 0 and v[k] < 0:
                    t1 = bisect(f, grid[k-1], grid[k])
                    # chercher la sortie
                    kk = k
                    while kk < n and v[kk] < 0: kk += 1
                    if kk >= n: continue
                    t2 = bisect(f, grid[kk-1], grid[kk])
                    out.append(dict(kind=kind, s=i, t1=t1, t2=t2))
    return out

def work(rng):
    a, b = rng
    return find_mutual(a, b), transits(a, b)

if __name__ == "__main__":
    j0 = Epoch(2026,5,9).jde(); j1 = Epoch(2027,8,14).jde()
    chunks = []; t = j0; L = 12
    while t < j1:
        chunks.append((t, min(t+L+0.2, j1))); t += L
    import time; T=time.time(); res=[]
    with Pool(2) as p:
        for k,r in enumerate(p.imap_unordered(work, chunks)):
            res.append(r); print(k+1,'/',len(chunks), round(time.time()-T), 's', flush=True)
    mut = []; tr = []
    for m, x in res: mut += m; tr += x
    def dedupe(lst, key):
        seen = {}; out = []
        for e in sorted(lst, key=lambda e: e["t1"]):
            k = key(e)
            if any(abs(e["t1"]-seen_t) < 0.01 for seen_t in seen.get(k, [])): continue
            seen.setdefault(k, []).append(e["t1"]); out.append(e)
        return out
    mut = dedupe(mut, lambda e: (e["kind"], e["a"], e["b"]))
    tr = dedupe(tr, lambda e: (e["kind"], e["s"]))
    json.dump(dict(mutual=mut, transits=tr), open("raw.json","w"))
    print(len(mut), "mutual", len(tr), "transits")
