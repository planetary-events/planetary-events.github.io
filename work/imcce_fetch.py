# Récupère les phénomènes des satellites de Jupiter auprès de l’IMCCE (service Opale, même calcul que le formulaire SSP « Phénomènes de satellites »), par tranches de 250 jours, 2015-08 → 2036.
# Réponses brutes dans /home/claude/imcce/raw_*.json (≈ 27 Mo chacune, non versionnées) ; puis python3 work/saisons_build.py.
import json, urllib.request, datetime as dt, time, os, sys
t=dt.datetime(2015,8,1); end=dt.datetime(2036,1,15)
while t<end:
    fn=f"raw_{t:%Y%m%d}.json"
    if not os.path.exists(fn):
        url=f"https://opale.imcce.fr/api/v1/phenomena/satellites/599?date={t:%Y-%m-%dT00:00:00.000}&timescale=UTC&nbd=250"
        for k in range(3):
            try: d=urllib.request.urlopen(url,timeout=300).read(); open(fn,'wb').write(d); break
            except Exception as e: print('retry',fn,e,flush=True); time.sleep(20)
        print(fn, os.path.getsize(fn) if os.path.exists(fn) else 'ÉCHEC', flush=True); time.sleep(3)
    t+=dt.timedelta(days=250)
