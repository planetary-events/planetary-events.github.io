# Déclinaison de la page par langue (/en/, /de/…) : titre, description et aperçu de partage écrits en dur dans la langue
import json, re, os, html
U='https://planetary-events.github.io/'
src=open('/home/claude/work/site/index.html',encoding='utf-8').read()
I=json.load(open('/home/claude/work/i18n.json',encoding='utf-8'))
TK='Phénomènes mutuels des satellites galiléens et événements du système jovien — saison 2026-2027'
DK=[k for k in I['en'] if k.startswith('Phénomènes mutuels des satellites de Jupiter 2026-2027 (')][0]
OG={'en':'Jupiter mutual events 2026-2027 — occultations, eclipses, transits, GRS','nl':'Onderlinge verschijnselen van Jupiter 2026-2027 — bedekkingen, verduisteringen, overgangen, GRV',
'de':'Gegenseitige Ereignisse der Jupitermonde 2026-2027 — Bedeckungen, Finsternisse, Durchgänge, GRF','es':'Fenómenos mutuos de Júpiter 2026-2027 — ocultaciones, eclipses, tránsitos, GMR',
'it':'Fenomeni mutui di Giove 2026-2027 — occultazioni, eclissi, transiti, GMR','pt':'Fenômenos mútuos de Júpiter 2026-2027 — ocultações, eclipses, trânsitos, GMV',
'ja':'木星の相互現象 2026-2027 — 掩蔽、食、経過、大赤斑','zh':'木星互掩互食 2026-2027 — 掩、食、凌木、大红斑'}
LOC={'en':'en_GB','nl':'nl_BE','de':'de_DE','es':'es_ES','it':'it_IT','pt':'pt_BR','ja':'ja_JP','zh':'zh_CN'}
HL={'pt':'pt-BR'}
for l,og in OG.items():
    t=I[l].get(TK,TK); d=I[l].get(DK,DK); e=html.escape
    s=src
    s=s.replace('<html lang="fr">',f'<html lang="{HL.get(l,l)}">',1)
    s=re.sub(r'<title>[^<]*</title>',f'<title>{e(t)}</title>',s,1)
    s=re.sub(r'(<meta name="description" id="metaDesc" content=")[^"]*"',lambda m:m.group(1)+e(d,quote=True)+'"',s,1)
    s=re.sub(r'(<meta property="og:description" content=")[^"]*"',lambda m:m.group(1)+e(d,quote=True)+'"',s,1)
    s=re.sub(r'(<meta name="twitter:description" content=")[^"]*"',lambda m:m.group(1)+e(d,quote=True)+'"',s,1)
    s=re.sub(r'(<meta property="og:title" content=")[^"]*"',lambda m:m.group(1)+e(og,quote=True)+'"',s,1)
    s=re.sub(r'(<meta name="twitter:title" content=")[^"]*"',lambda m:m.group(1)+e(og,quote=True)+'"',s,1)
    s=s.replace(f'<link rel="canonical" href="{U}">',f'<link rel="canonical" href="{U}{l}/">',1)
    s=s.replace(f'<meta property="og:url" content="{U}">',f'<meta property="og:url" content="{U}{l}/">',1)
    s=s.replace('<meta property="og:locale" content="fr_BE">',f'<meta property="og:locale" content="{LOC[l]}">',1)
    os.makedirs(f'/home/claude/work/site/{l}',exist_ok=True)
    open(f'/home/claude/work/site/{l}/index.html','w',encoding='utf-8').write(s)
    print(l,t[:50],'|',og[:40])
