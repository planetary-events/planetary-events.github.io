#!/usr/bin/env python3
"""Page publiée allégée : sort les gros blocs de données de proto/index.html vers pubsite/d/*.js.

proto/index.html reste autonome (tout intégré : fichier « proposition », tests hors ligne).
pubsite/index.html ne garde intégré que ce qui sert à toutes les planètes ; un petit chargeur, placé avant le script principal,
écrit (document.write, donc chargés et exécutés dans l'ordre, avant le script principal) seulement les fichiers utiles :
  – traductions de la langue affichée (i18n, mi18n) ;
  – données de Mars (mdata, mi18n) sur la page de Mars, de Saturne (stab, rtau, rcol, rbjj) sur celle de Saturne ;
    planète pas encore connue (première visite sans paramètre) : les deux, la page choisit ensuite.
Le répertoire des localités (gaz), le fond de carte (world) et les données du bandeau de la semaine (rappr, rares) sont chargés plus tard, à la demande (gzReady, pevLoad).
Noms de fichiers avec empreinte du contenu : jamais de version périmée dans un cache.
Usage : python3 split_build.py [entrée] [répertoire de sortie]
"""
import hashlib, json, os, re, sys
ICI = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, 'proto', 'index.html')
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ICI, 'pubsite')
LANGS = ['fr', 'en', 'nl', 'de', 'es', 'it', 'pt', 'ja', 'zh']
WHOLE = ['mdata', 'stab', 'rtau', 'rcol', 'rbjj', 'gaz', 'world', 'rappr', 'rares']
PERLANG = ['i18n', 'mi18n']

s = open(SRC, encoding='utf-8').read()
D = os.path.join(OUT, 'd'); os.makedirs(D, exist_ok=True)
for f in os.listdir(D):
    if f.endswith('.js'): os.remove(os.path.join(D, f))
F = {}
def write(key, obj):
    txt = json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
    body = f'(window.PEVD=window.PEVD||{{}})[{json.dumps(key.split("-")[0])}]={txt};\n'
    h = hashlib.sha1(body.encode()).hexdigest()[:10]
    name = f'{key}.{h}.js'; open(os.path.join(D, name), 'w', encoding='utf-8').write(body); F[key] = 'd/' + name

def take(i):
    global s
    m = re.search(r'<script id="' + i + r'" type="application/json">', s)
    assert m, i
    e = s.index('</script>', m.end()); txt = s[m.end():e]; s = s[:m.start()] + s[e + 9:]
    return json.loads(txt)

for i in WHOLE: write(i, take(i))
for i in PERLANG:
    j = take(i)
    for L in LANGS: write(f'{i}-{L}', {L: j[L]} if L in j else {})

loader = """<script>/* chargeur des données (voir mars/split_build.py) */
(function(){ var F=%s, q=new URLSearchParams(location.search), pl=q.get('planet'), lg=q.get('lang'), L={fr:1,en:1,nl:1,de:1,es:1,it:1,pt:1,ja:1,zh:1}, P=null;
  window.PEVF=F; window.PEVD=window.PEVD||{};
  if(pl==='saturn') pl='saturne'; if(pl==='mars'||pl==='jupiter'||pl==='saturne') P=pl; else { try{ var v=localStorage.getItem('pevPlanet'); if(v==='mars'||v==='jupiter'||v==='saturne') P=v; }catch(e){} }
  if(!L[lg]){ lg=null; try{ var s=localStorage.getItem('phemuLang'); if(L[s]) lg=s; }catch(e){} }
  if(!lg){ var a=navigator.languages||[navigator.language||'fr']; for(var i=0;i<a.length;i++){ var x=String(a[i]).slice(0,2).toLowerCase(); if(L[x]){ lg=x; break; } } lg=lg||'en'; }
  var w=function(k){ document.write('<script src="'+F[k]+'"><\\/script>'); };
  w('i18n-'+lg);
  if(!P||P==='mars'){ w('mdata'); w('mi18n-'+lg); }
  if(!P||P==='saturne'){ w('stab'); w('rtau'); w('rcol'); w('rbjj'); }
})();</script>
""" % json.dumps(F, separators=(',', ':'))
k = s.rindex('<script>', 0, s.index('const PLANET='))   # script principal : le chargeur juste avant
s = s[:k] + loader + s[k:]
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(s)
tot = sum(os.path.getsize(os.path.join(D, f)) for f in os.listdir(D))
print(f'page {len(s.encode())/1e6:.2f} Mo + {len(F)} fichiers de données ({tot/1e6:.2f} Mo)')
