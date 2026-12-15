import base64, json, re, os, shutil
D='/home/claude/mars'; OUT=D+'/proposition'; shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT)
s=open(D+'/mars_template.html').read()
s=s.replace('/*BASECSS*/',open(D+'/base.css').read()).replace('/*MEPH*/',open(D+'/mars_eph.json').read()).replace('/*MEV*/',open(D+'/mars_ev.json').read()).replace('/*MTEX*/',base64.b64encode(open('/tmp/mtex/mars.png','rb').read()).decode())
open(OUT+'/mars.html','w').write(s)
# Jupiter : page actuelle + barre de choix de planète
j=open('/home/claude/work/phenomenes_mutuels_jupiter_2026-2027.html').read()
bar='''<style>.pbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;max-width:1500px;margin:0 auto;padding:10px 24px 0;box-sizing:border-box}.pbar .brand{font-weight:700;color:#ffd27a}.pbar a.pl{padding:5px 14px;border:1px solid #26335a;border-radius:999px;color:#e6ebf7;text-decoration:none;font-size:14px;background:#121a31}.pbar a.pl.on{border-color:#c58cff;background:#2a1d45}.pbar .proto{margin-left:auto;font-size:12px;color:#f2c94c}</style>
<div class="pbar"><a class="brand" href="index.html" style="text-decoration:none">🪐 Planetary Events</a><a class="pl on" href="jupiter.html">Jupiter</a><a class="pl" href="mars.html">Mars</a><span class="proto">Proposition — non publiée</span></div>'''
j=re.sub(r'(<body[^>]*>)',lambda m:m.group(1)+'\n'+bar,j,count=1)
j=j.replace('<meta name="description"','<meta name="robots" content="noindex">\n<meta name="description"',1)
open(OUT+'/jupiter.html','w').write(j)
for f in ['icon-192.png','icon-512.png','icon-maskable-512.png','manifest.webmanifest','sw.js']:
    shutil.copy('/home/claude/work/pwa/'+f,OUT+'/'+f)
open(OUT+'/index.html','w').write(open(D+'/landing.html').read())
print(os.listdir(OUT))
