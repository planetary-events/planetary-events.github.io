#!/usr/bin/env python3
"""Checklist automatique avant publication (Planetary Events).
1. Date de version du pied de page = aujourd'hui (Bruxelles), 9 langues, Jupiter + Mars.
2. Cache sw.js = pev-vAAAAMMJJ + lettre suivante.
3. Rebuild i18n Jupiter + Mars + page.
4. Copie pubsite, fichier proposition, zip.
5. Contrôles : date présente dans les 9 langues, ancienne date absente, syntaxe JS, sw bumpé.
Usage : python3 prepublish.py   (échoue bruyamment si un point n'est pas OK)
"""
import re, subprocess, sys, datetime, zoneinfo, os, glob
W='/home/claude/work'; M='/home/claude/mars'
d=datetime.datetime.now(zoneinfo.ZoneInfo('Europe/Brussels')).date()
D,Mo,Y=d.day,d.month,d.year
fr=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre']
en=['January','February','March','April','May','June','July','August','September','October','November','December']
nl=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december']
de=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember']
es=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
it=['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre']
pt=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro']
A=lambda L:'('+'|'.join(L)+')'
rules=[ # (regex, remplacement)
 (r'(version du )\d{1,2}(?:er)? '+A(fr)+r' \d{4}', lambda m:f'{m.group(1)}{"1er" if D==1 else D} {fr[Mo-1]} {Y}'),
 (r'(version of )\d{1,2} '+A(en)+r' \d{4}', lambda m:f'{m.group(1)}{D} {en[Mo-1]} {Y}'),
 (r'(versie van )\d{1,2} '+A(nl)+r' \d{4}', lambda m:f'{m.group(1)}{D} {nl[Mo-1]} {Y}'),
 (r'(Version vom )\d{1,2}\. '+A(de)+r' \d{4}', lambda m:f'{m.group(1)}{D}. {de[Mo-1]} {Y}'),
 (r'(versión del )\d{1,2} de '+A(es)+r' de \d{4}', lambda m:f'{m.group(1)}{D} de {es[Mo-1]} de {Y}'),
 (r'(versione del )\d{1,2} '+A(it)+r' \d{4}', lambda m:f'{m.group(1)}{D} {it[Mo-1]} {Y}'),
 (r'(versão de )\d{1,2} de '+A(pt)+r' de \d{4}', lambda m:f'{m.group(1)}{D} de {pt[Mo-1]} de {Y}'),
 (r'\d{4}年\d{1,2}月\d{1,2}日版', lambda m:f'{Y}年{Mo}月{D}日版'),
]
files=glob.glob(f'{W}/src/*.html')+glob.glob(f'{M}/src/*')+[os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','i18n','textes.txt')]   # le pied de page en 9 langues (sources, pas les fichiers produits)
for f in files:
  s=open(f).read(); o=s
  for r,fn in rules: s=re.sub(r,fn,s)
  if s!=o: open(f,'w').write(s); print('date →',os.path.basename(f))
run=lambda c,cwd: subprocess.run(c,shell=True,cwd=cwd,check=True,capture_output=True,text=True).stdout
print(run('python3 assemble.py',W).strip())   # modèle assemblé à partir de work/src/
print(run('python3 ../i18n/build_i18n.py',M).strip())   # traductions : table unique i18n/textes.txt
run('python3 proto_build.py',M)   # page complète (la ligne était restée en commentaire : la page publiée dépendait d’une construction précédente)
# sw.js
sw=f'{M}/pubsite/sw.js'; s=open(sw).read(); cur=re.search(r'pev-v(\d{8})([a-z]*)',s)
base=f'{Y}{Mo:02d}{D:02d}'
def _inc(t):
  if not t: return 'a'
  if t[-1]!='z': return t[:-1]+chr(ord(t[-1])+1)
  return _inc(t[:-1])+'a' if len(t)>1 else 'za'
nxt='a' if cur.group(1)!=base else _inc(cur.group(2))
s=s.replace(cur.group(0),f'pev-v{base}{nxt}'); open(sw,'w').write(s); print('sw →',f'pev-v{base}{nxt}')
print(run('python3 sitemap_build.py',M).strip())   # plan du site daté du jour, toutes les adresses
run('mkdir -p pubsite/tex pubsite/saisons && cp ../work/tex/*.jpg pubsite/tex/ && cp ../work/saisons/*.json ../work/saisons/*.bin pubsite/saisons/ && python3 split_build.py && cp proto/index.html planetary-events_proposition.html && rm -f Planetary-Events_site.zip && cd pubsite && zip -qr ../Planetary-Events_site.zip .',M)
# fichier proposition autonome : cartes détaillées intégrées (le site publié les charge depuis tex/)
import base64, json
_pp=f'{M}/planetary-events_proposition.html'; _s=open(_pp).read()
_emb={k:'data:image/jpeg;base64,'+base64.b64encode(open(f'{M}/pubsite/tex/{f}','rb').read()).decode() for k,f in [('j','jupiter-2k.jpg'),('1','io-2k.jpg'),('2','europa-2k.jpg'),('3','ganymede-2k.jpg'),('4','callisto-2k.jpg'),('m','mars-2k.jpg')]}
_n=_s.count('/*TEXHI*/'); assert _n==2, 'marqueur TEXHI'
_s=re.sub(r'/\*TEXHI\*/.*?/\*TEXHI\*/', lambda m: json.dumps(_emb), _s, count=1, flags=re.S); open(_pp,'w').write(_s)
# contrôles
h=open(f'{M}/pubsite/index.html').read(); bad=[]
import glob as _g
h+=''.join(open(f).read() for f in _g.glob(f'{M}/pubsite/d/*.js'))   # page allégée : traductions dans d/*.js
need=[f'version du {"1er" if D==1 else D} {fr[Mo-1]} {Y}',f'version of {D} {en[Mo-1]} {Y}',f'versie van {D} {nl[Mo-1]} {Y}',
 f'Version vom {D}. {de[Mo-1]} {Y}',f'versión del {D} de {es[Mo-1]} de {Y}',f'versione del {D} {it[Mo-1]} {Y}',
 f'versão de {D} de {pt[Mo-1]} de {Y}',f'{Y}年{Mo}月{D}日版']
for n in need:
  if n not in h: bad.append('date absente: '+n)
for r,_ in rules:
  for m in re.finditer(r,h):
    if m.group(0) not in need: bad.append('ancienne date: '+m.group(0))
js='\n;\n'.join(re.findall(r'<script>(.*?)</script>',h,re.S)); open('/tmp/pp.js','w').write(js)
if subprocess.run('node --check /tmp/pp.js',shell=True).returncode: bad.append('erreur de syntaxe JS')
# parité Jupiter ↔ Mars : les commandes communes de « … cette nuit » doivent exister des deux côtés
COMMON=['Panel','Title','H','Now','Date','Prev','Next','Play','Stop','Sl','Time','Link','Cv','Alt']
jn=set(re.findall(r'id="jn(\w+)"',h)); mn=set(re.findall(r'id="mn(\w+)"',h))
for c in COMMON:
  if c not in jn: bad.append(f'parité : jn{c} absent (Jupiter)')
  if c not in mn: bad.append(f'parité : mn{c} absent (Mars)')
# AltT/CfgT/EvT : titres déplacés par la disposition propre à Jupiter (hauteur à droite du globe, 23/12/2026)
new_j=sorted(jn-mn-{'Cfg','Ev','Kv','Leg','Right','AltT','CfgT','EvT'}); new_m=sorted(mn-jn-{'Alert','Info','Mag','Ph','PhB','Tl'})
if new_j or new_m: bad.append(f'parité : nouvelle commande d’un seul côté — Jupiter {new_j} / Mars {new_m} (à reporter, ou à déclarer propre à une planète)')
# fonctions partagées appelées des deux côtés
for fn in ['pevNight({P:\'jn\',pl:JN.pl','pevNight({P:\'mn\',pl:\'mars\'','watchCv(']:   # lecteur commun des deux planètes
  if fn not in h: bad.append('parité : appel manquant '+fn)
print('''Rappel parité (à confirmer à chaque livraison) — sections communes Jupiter/Mars :
 paramètres d’observation, en-tête/sélecteur, « … cette nuit » (titre, ↺, ‹ ›, ▶ ■, curseur, 🔗, adresse),
 animations de détail (arrêt, ■), réglage Soleil, redimensionnement, mode smartphone, méthodes (9 langues), pied de page.''')
# erreurs JavaScript à l'ouverture (Jupiter et Mars, 3 langues, ordinateur et smartphone)
import asyncio
from playwright.async_api import async_playwright
async def _pe():
  out=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/opt/pw-browsers/chromium-1243/chrome-linux64/chrome')
    for pl in ['jupiter','mars']:
      for L,mob in [('fr',False),('en',True),('ja',False)]:
        ctx=await b.new_context(viewport={'width':390 if mob else 1400,'height':900},is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e,errs=errs:errs.append(str(e)))
        await pg.goto(f'file://{M}/pubsite/index.html?planet={pl}&lang={L}'); await pg.wait_for_timeout(3000)
        for e in errs: out.append(f'erreur JS {pl}/{L}: {e}')
        await ctx.close()
    await b.close()
  return out
bad+=asyncio.run(_pe())
if bad: print('ÉCHEC'); [print(' -',b) for b in bad]; sys.exit(1)
print('CHECKLIST OK —',d.isoformat())
# suite de tests permanente (tests/run_tests.py) : publication bloquée en cas d’échec
if '--sans-tests' not in sys.argv:
    _t=subprocess.run([sys.executable,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tests','run_tests.py')]+(['--rapide'] if '--rapide' in sys.argv else []),capture_output=True,text=True)
    _l=[x for x in _t.stdout.splitlines() if x.startswith('  ✗') or 'tests réussis' in x]
    print('\n'.join(_l))
    if _t.returncode: print('TESTS EN ÉCHEC — ne pas publier'); sys.exit(1)
    print('TESTS OK')
