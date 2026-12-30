#!/usr/bin/env python3
"""Suite de tests permanente de Planetary Events.

Teste la page construite (mars/pubsite) dans un vrai navigateur :
  1. pages : Jupiter et Mars × 9 langues — erreurs JavaScript, textes français oubliés, débordement sur téléphone (360 px) ;
  2. calculs : événements de plusieurs nuits, positions des satellites, géométrie de Mars, hauteurs — comparés à une référence enregistrée ;
  3. images : globes de Jupiter et de Mars à des instants fixés (rendu CPU) — comparés à des images de référence ;
  4. scénarios : temps réel, saisie de l'heure à la seconde, plage 24 h et passage de midi, plein écran, zoom et déplacement,
     clic lecture/pause, mémoire de date par planète, saisie de date au clavier, orientation du téléphone ;
  5. calage : contour de la GTR aux dimensions ALPO et image Hubble calée sur ce contour (le contour fait foi).

Usage :
  python3 tests/run_tests.py                  lance tout ; code de sortie 1 en cas d'échec
  python3 tests/run_tests.py --rapide         sans les 9 langues sur téléphone (seulement fr, en, ja)
  python3 tests/run_tests.py --nouvelle-ref   réenregistre les références de calcul et d'images (après un changement voulu)
"""
import asyncio, json, os, sys, threading, functools, http.server, socketserver, io, re
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from playwright.async_api import async_playwright

ICI = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ICI, '..', 'mars', 'pubsite')
REF = os.path.join(ICI, 'ref')
CHROME = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'
GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
LANGS = ['fr', 'en', 'nl', 'de', 'es', 'it', 'pt', 'ja', 'zh']
NOUVELLE_REF = '--nouvelle-ref' in sys.argv
RAPIDE = '--rapide' in sys.argv
SEUL = [a[7:] for a in sys.argv if a.startswith('--seul=')]
NOW = '2026-12-15T06:10:00Z'   # « maintenant » simulé : Jupiter et Mars sont levées à Liers
# textes français qui ne doivent pas apparaître dans les autres langues ('Campagne' est aussi le mot néerlandais)
FR = re.compile(r"\b(zone à aurores|méridien central|côté nuit|éclairé|nuit du|lever du jour|hauteur de|Chargement|Afficher|Niveaux|Conseils|À définir|cette nuit|Phase et face|formation au|date clé|ligne verte|Éphémérides|Quadrature ouest|Opposition de Mars|saison martienne|du soir martien|du matin martien|Plus courte|Dates clés|temps réel|Soleil levé|sous l’horizon|Plage de lecture)\b", re.I)

RES = []
def ok(nom, cond, detail=''):
    RES.append((nom, bool(cond), detail))
    print(('  ✓ ' if cond else '  ✗ ') + nom + ('' if cond else f'  — {detail}'), flush=True)

def serveur():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Q, directory=SITE)
    class S(socketserver.ThreadingTCPServer): allow_reuse_address = True; daemon_threads = True
    s = S(('127.0.0.1', 0), h); threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, f'http://127.0.0.1:{s.server_address[1]}/index.html'

async def page(b, url, mob=False, w=1200, h=900, gl=True, now=NOW):
    ctx = await b.new_context(viewport={'width': 360 if mob else w, 'height': 780 if mob else h}, is_mobile=mob, has_touch=mob,
                              device_scale_factor=2 if mob else 1, locale='fr-BE', timezone_id='Europe/Brussels')
    pg = await ctx.new_page(); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and not re.search(r'Failed to load resource|net::|ERR_|403|CORS|fetch', m.text) and pg.errs.append('console : ' + m.text[:200]))
    if now: await pg.clock.set_system_time(now)
    await pg.goto(url); await pg.wait_for_timeout(4500)
    return ctx, pg

# ---------- 1. pages ----------
async def t_pages(b, U):
    print('1. Pages : erreurs, traductions, téléphone')
    langs = ['fr', 'en', 'ja'] if RAPIDE else LANGS
    for pl in ('jupiter', 'mars'):
        for L in langs:
            ctx, pg = await page(b, f'{U}?planet={pl}&lang={L}', mob=True)
            try: await pg.evaluate("openDetail(shown[0])"); await pg.wait_for_timeout(600)
            except Exception: pass
            txt = await pg.evaluate("document.body.innerText")
            fr = sorted({m.group(0) for m in FR.finditer(txt)}) if L != 'fr' else []
            dep = await pg.evaluate("document.documentElement.scrollWidth-innerWidth")
            ok(f'{pl} {L} : sans erreur', not pg.errs, pg.errs[:2])
            ok(f'{pl} {L} : aucun texte français oublié', not fr, fr)
            ok(f'{pl} {L} : pas de débordement à 360 px', dep <= 0, f'{dep} px')
            await ctx.close()
    for pl in ('jupiter', 'mars'):
        ctx, pg = await page(b, f'{U}?planet={pl}&lang=fr')
        ok(f'{pl} ordinateur : sans erreur', not pg.errs, pg.errs[:2]); await ctx.close()

# ---------- 2. calculs ----------
NUITS = ['2026-12-15', '2026-12-19', '2027-01-10', '2027-03-20', '2024-11-02', '2020-07-15']
async def t_calculs(b, U):
    print('2. Calculs : référence enregistrée')
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr')
    J = await pg.evaluate("""N=>{ const r={}; const R=x=>x==null?null:Math.round(x/1000);
      for(const d of N){ const A=nightStartOf(Date.parse(d+'T20:00:00Z'));
        r['ev '+d]=jnEVs(A).map(q=>[q.k,q.s??null,q.sh?1:0,R(q.t1),R(q.t2),R(q.tm)]).sort((a,b)=>(a[3]??a[5])-(b[3]??b[5])||String(a).localeCompare(String(b)));
        for(const h of [21,1,4]){ const ts=A+(h<12?h+12:h-12)*3600000; r['sat '+d+' '+h]=moonsLow(ts).map(o=>[+o.x.toFixed(4),+o.y.toFixed(4),+o.z.toFixed(4)]);
          const v=altOf(ts); r['alt '+d+' '+h]=[+v.s.toFixed(2),+v.j.toFixed(2)]; } }
      return r; }""", NUITS)
    await ctx.close()
    ctx, pg = await page(b, f'{U}?planet=mars&lang=fr')
    M = await pg.evaluate("""N=>{ const r={};
      for(const d of N){ const A=nightStartOf(Date.parse(d+'T20:00:00Z'));
        for(const h of [21,1,4]){ const ts=A+(h<12?h+12:h-12)*3600000, g=mGeo(ts); r['mars '+d+' '+h]=[g.CM,g.LT,g.k,g.q,g.D].map(x=>+(+x).toFixed(3));
          const v=altOf(ts); r['alt '+d+' '+h]=[+v.s.toFixed(2),+v.j.toFixed(2)]; } }
      return r; }""", NUITS)
    await ctx.close()
    cur = {'jupiter': J, 'mars': M}; f = os.path.join(REF, 'calculs.json')
    if NOUVELLE_REF or not os.path.exists(f):
        json.dump(cur, open(f, 'w'), ensure_ascii=False, indent=0); ok('calculs : référence enregistrée', True); return
    ref = json.load(open(f))
    for pl in ('jupiter', 'mars'):
        diff = [k for k in set(ref[pl]) | set(cur[pl]) if ref[pl].get(k) != cur[pl].get(k)]
        ok(f'calculs {pl} : identiques à la référence ({len(cur[pl])} valeurs)', not diff, diff[:5])

# ---------- 3. images ----------
IMGS = [('jupiter', 'jnCv', '2026-12-15T18:10:00Z'), ('jupiter', 'jnCv', '2026-12-19T06:11:00Z'), ('mars', 'mnCv', '2027-01-05T00:30:00Z')]
async def t_images(b, U):
    print('3. Images : rendu des globes')
    from PIL import Image, ImageChops, ImageStat
    for pl, cv, t in IMGS:
        ctx, pg = await page(b, f'{U}?planet={pl}&lang=fr&t={t}&nogl')
        el = await pg.query_selector('#' + cv); await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(1500)
        im = Image.open(io.BytesIO(await el.screenshot())).convert('RGB'); await ctx.close()
        f = os.path.join(REF, f'img_{pl}_{t[:13]}.png')
        if NOUVELLE_REF or not os.path.exists(f):
            im.save(f); ok(f'image {pl} {t} : référence enregistrée', True); continue
        r = Image.open(f).convert('RGB')
        if r.size != im.size: ok(f'image {pl} {t} : même taille', False, f'{im.size} au lieu de {r.size}'); continue
        d = ImageChops.difference(r, im).convert('L'); moy = ImageStat.Stat(d).mean[0]
        part = sum(1 for p in d.getdata() if p > 40) / (d.width * d.height)
        ok(f'image {pl} {t} : identique à la référence', moy < 1.0 and part < 0.005, f'écart moyen {moy:.2f}, pixels très différents {part*100:.2f} %')
        if not (moy < 1.0 and part < 0.005): im.save(f.replace('.png', '_ACTUEL.png'))

# ---------- 4. scénarios ----------
async def t_scenarios(b, U):
    print('4. Scénarios')
    for pl, P in (('jupiter', 'jn'), ('mars', 'mn')):
        ctx, pg = await page(b, f'{U}?planet={pl}&lang=fr')
        S = lambda: pg.evaluate(f"()=>({{spd:document.getElementById('{P}Live').classList.contains('on')?'rt':document.getElementById('{P}Spd').value,time:document.getElementById('{P}Time').textContent,play:document.getElementById('{P}Play').textContent,url:location.search,date:document.getElementById('{P}Date').value,rg:document.getElementById('{P}Rg').textContent}})")
        s = await S(); ok(f'{pl} : temps réel au démarrage (planète levée)', s['spd'] == 'rt' and 'temps réel' in s['time'], s)
        await pg.click(f'#{P}Play'); await pg.wait_for_timeout(500); s = await S()
        ok(f'{pl} : pause → sortie du temps réel', s['spd'] != 'rt' and 'temps réel' not in s['time'] and s['play'] == '▶', s)
        async def heure(v):
            await pg.click(f'#{P}Time'); await pg.evaluate(f"document.querySelector('#{P}Time .pevDV').focus()")
            await pg.keyboard.type(v[8:10] + v[5:7] + v[0:4] + v[11:13] + v[14:16] + v[17:19], delay=30); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(700)
        await heure('2026-12-15T05:12:34'); s = await S()
        ok(f'{pl} : heure à la seconde', '05h12:34' in s['time'] and 't=2026-12-15T04:12:34Z' in s['url'], s)
        await pg.click(f'#{P}Time'); await pg.evaluate(f"document.querySelector('#{P}Time .pevDV[data-v=mi]').focus()"); await pg.keyboard.press('ArrowUp'); await pg.wait_for_timeout(400); u1 = pg.url
        await pg.click(f'#{P}Time .pevDV[data-v=h] ~ button'); await pg.wait_for_timeout(400); u2 = pg.url; await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400); s = await S()
        ok(f'{pl} : flèches ↑ et ▼ de l’éditeur appliquées tout de suite', 't=2026-12-15T04:13:34Z' in u1 and 't=2026-12-15T03:13:34Z' in u2 and '04h13:34' in s['time'], [u1[-24:], u2[-24:], s['time']])
        await pg.click(f'#{P}Time'); bb = await (await pg.query_selector(f'#{P}Time button[data-k=mi][data-d="1"]')).bounding_box()
        await pg.mouse.move(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.mouse.down(); await pg.wait_for_timeout(1300); await pg.mouse.up(); await pg.wait_for_timeout(300)
        mi = int(await pg.evaluate(f"document.querySelector('#{P}Time .pevDV[data-v=mi]').textContent")); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        ok(f'{pl} : flèche ▲ maintenue → défilement', mi >= 13 + 5, mi)
        await heure('2026-12-15T10:30:00'); s = await S()
        ok(f'{pl} : heure hors observation → plage 24 h', '10h30:00' in s['time'] and 'observable' in s['rg'].lower(), s)
        await pg.click(f'#{P}Rg'); await pg.wait_for_timeout(400); s = await S(); ok(f'{pl} : bouton → période d’observation', '24 h' in s['rg'], s)
        await pg.click(f'#{P}Rg'); await pg.wait_for_timeout(400)
        await heure('2026-12-15T11:58:30'); await pg.select_option(f'#{P}Spd', '4'); await pg.click(f'#{P}Play'); await pg.wait_for_timeout(1500); s = await S()
        ok(f'{pl} : lecture 24 h → passage à la nuit suivante à midi', s['date'] == '2026-12-15' and s['play'] == '⏸', s)
        await pg.click(f'#{P}Play')
        # plein écran
        await pg.evaluate(f"fsOpen(document.getElementById('{P}Cv'))"); await pg.wait_for_timeout(900)
        opts = await pg.evaluate("[...document.getElementById('fsSpd').options].map(o=>o.value).join(',')+'|'+getComputedStyle(document.getElementById('fsLive')).display")
        ok(f'{pl} plein écran : « Vitesse réelle » et bouton ● Maintenant', 'real' in opts and 'rt' not in opts and not opts.endswith('none'), opts)
        await pg.click('#fsTime'); await pg.wait_for_timeout(300)
        ok(f'{pl} plein écran : heure modifiable', bool(await pg.query_selector('#fsTime .pevDT')))
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        ok(f'{pl} plein écran : Échap dans le champ ne ferme pas le plein écran', await pg.evaluate("!!FS.cv"))
        z0 = await pg.evaluate(f"(()=>{{const S=ZMS['{P}Cv'];return [S.follow,S.f0]}})()"); ok(f'{pl} : pas de suivi automatique', z0 == [False, False], z0)
        bb = await (await pg.query_selector(f'#{P}Cv')).bounding_box(); cx, cy = bb['x'] + bb['width'] * 0.7, bb['y'] + bb['height'] * 0.4
        u0 = await pg.evaluate(f"ZMS['{P}Cv'].u")   # Mars : vue décalée vers la droite à l’ouverture du plein écran (petits graphiques)
        await pg.mouse.move(cx, cy); await pg.mouse.wheel(0, -600); await pg.wait_for_timeout(500)
        z = await pg.evaluate(f"(()=>{{const S=ZMS['{P}Cv'];return [S.z,S.u,S.v]}})()"); ok(f'{pl} : zoom vers le pointeur', z[0] > 2 and z[1] > u0 + 0.1, [z, u0])
        await pg.mouse.wheel(0, 1500); await pg.wait_for_timeout(400); await pg.mouse.down(); await pg.mouse.move(cx - 60, cy + 30, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(300)
        z = await pg.evaluate(f"(()=>{{const S=ZMS['{P}Cv'];return [S.z,S.u,S.v]}})()"); ok(f'{pl} : déplacement en vue entière', z[0] <= 1 and z[1] != 0, z)
        await pg.evaluate("fsClose()"); await pg.wait_for_timeout(300)
        await pg.evaluate(f"fsOpen(document.getElementById('{P}Alt'))"); await pg.wait_for_timeout(600)
        a = (await S())['play']; b2 = await (await pg.query_selector(f'#{P}Alt')).bounding_box()
        await pg.mouse.click(b2['x'] + b2['width'] / 2, b2['y'] + b2['height'] / 2); await pg.wait_for_timeout(700)
        ok(f'{pl} : clic sur la hauteur (plein écran) = lecture/pause', (await S())['play'] != a)
        await pg.evaluate("fsClose()"); await pg.wait_for_timeout(300)
        # boutons de nuit : suivante, précédente, arrêt, « Cette nuit », date
        d0 = (await S())['date']; await pg.click(f'#{P}Next'); await pg.wait_for_timeout(600); d1 = (await S())['date']
        await pg.click(f'#{P}Prev'); await pg.wait_for_timeout(600); d2 = (await S())['date']
        ok(f'{pl} : nuit suivante puis précédente', d1 > d0 and d2 == d0, [d0, d1, d2])
        await pg.click(f'#{P}Stop'); await pg.wait_for_timeout(400)
        ok(f'{pl} : arrêt → début de la plage', await pg.evaluate(f"+document.getElementById('{P}Sl').value") == 0)
        await pg.click(f'#{P}Next'); await pg.wait_for_timeout(500); await pg.click(f'#{P}Now'); await pg.wait_for_timeout(600); s = await S()
        ok(f'{pl} : « Cette nuit » revient à la nuit en cours, période d’observation', s['date'] == '2026-12-14' and '24 h' in s['rg'] and '&t=' not in s['url'], s)
        await pg.evaluate(f"(()=>{{const d=document.getElementById('{P}Date'); d.value='2027-02-11'; d.dispatchEvent(new Event('change'));}})()"); await pg.wait_for_timeout(900)
        ok(f'{pl} : date choisie dans le champ', (await S())['date'] == '2027-02-11' and 't=2027-02-1' in (await S())['url'], await S())
        ok(f'{pl} scénarios : sans erreur', not pg.errs, pg.errs[:2]); await ctx.close()
    # barre de temps : longueur constante en plage 24 h, saisir le curseur met en pause, le curseur suit après un glissé
    for pl, P in (('jupiter', 'jn'), ('mars', 'mn')):
        ctx, pg = await page(b, f'{U}?planet={pl}&lang=fr&t=2026-12-15T12:00Z')
        if await pg.evaluate(f"document.getElementById('{P}Rg').dataset.rg") != '24': await pg.click(f'#{P}Rg'); await pg.wait_for_timeout(300)
        async def largeurs(sid, pause):
            ws = set()
            for v in range(0, 1001, 25):
                await pg.evaluate(f"(()=>{{const s=document.getElementById('{P}Sl'); s.value={v}; s.dispatchEvent(new Event('input'));}})()"); await pg.wait_for_timeout(pause)
                ws.add(round(await pg.evaluate(f"document.getElementById('{sid}').getBoundingClientRect().width")))
            return sorted(ws)
        n24 = await pg.evaluate("tonHours(tonA()).length"); await pg.click(f'#{P}Rg'); await pg.wait_for_timeout(300); nob = await pg.evaluate("tonHours(tonA()).length"); await pg.click(f'#{P}Rg'); await pg.wait_for_timeout(300)
        ok(f'{pl} : l’encart « Conditions » suit la plage (24 h : midi à midi ; sinon la nuit)', n24 == 24 and 8 <= nob < 24, [n24, nob])
        ws = await largeurs(f'{P}Sl', 20); ok(f'{pl} : barre de temps de longueur constante sur 24 h', len(ws) == 1, ws)
        await pg.evaluate(f"fsOpen(document.getElementById('{P}Cv'))"); await pg.wait_for_timeout(800)
        ws = await largeurs('fsSl', 60); ok(f'{pl} plein écran : barre de temps de longueur constante sur 24 h', len(ws) == 1, ws)
        await pg.click('#fsPlay'); await pg.wait_for_timeout(500)
        bb = await (await pg.query_selector('#fsSl')).bounding_box(); y = bb['y'] + bb['height'] / 2
        await pg.mouse.move(bb['x'] + bb['width'] * 0.3, y); await pg.mouse.down(); await pg.mouse.move(bb['x'] + bb['width'] * 0.5, y, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(800)
        ok(f'{pl} plein écran : saisir le curseur met en pause', await pg.evaluate("document.getElementById('fsPlay').textContent") == '▶')
        v1 = await pg.evaluate("+document.getElementById('fsSl').value"); await pg.keyboard.press('Space'); await pg.wait_for_timeout(1500)
        v2 = await pg.evaluate("+document.getElementById('fsSl').value"); ok(f'{pl} plein écran : après un glissé, le curseur suit la lecture', v2 > v1 + 1, [v1, v2])
        ok(f'{pl} barre de temps : sans erreur', not pg.errs, pg.errs[:2]); await ctx.close()
    # ● Maintenant et vitesse réelle (« … cette nuit ») ; animations de phénomènes : vitesse réelle, éditeur limité, barre constante
    for pl, P in (('jupiter', 'jn'), ('mars', 'mn')):
        ctx, pg = await page(b, f'{U}?planet={pl}&lang=fr&t=2026-12-16T02:00Z')
        await pg.click(f'#{P}Live'); await pg.wait_for_timeout(700)
        on = await pg.evaluate(f"[document.getElementById('{P}Live').classList.contains('on'),document.getElementById('{P}Time').textContent,document.getElementById('{P}Spd').value]")
        ok(f'{pl} : ● Maintenant → suit l’horloge, vitesse affichée « réelle »', on[0] and 'temps réel' in on[1] and on[2] == 'real', on)
        await pg.select_option(f'#{P}Spd', 'real'); await pg.wait_for_timeout(300)
        t1 = await pg.evaluate(f"+document.getElementById('{P}Sl').value"); await pg.wait_for_timeout(2000); t2 = await pg.evaluate(f"+document.getElementById('{P}Sl').value")
        lv = await pg.evaluate(f"document.getElementById('{P}Live').classList.contains('on')")
        ok(f'{pl} : vitesse réelle → lecture lente, sortie du suivi de l’horloge', not lv and 0 < t2 - t1 < 1, [t1, t2, lv])
        await pg.select_option(f'#{P}Spd', '1'); await ctx.close()
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr')
    await pg.evaluate("openDetail(EV.find(q=>q.k==='OC'&&q.tm>Date.parse('2026-12-01')))"); await pg.wait_for_timeout(1200)
    ws = set()
    for v in (0, 0.25, 0.5, 0.75, 1):
        await pg.evaluate(f"(()=>{{sl.value=+sl.min+({v})*(sl.max-sl.min); drawDetail();}})()"); await pg.wait_for_timeout(80)
        ws.add(round(await pg.evaluate("document.getElementById('slider').getBoundingClientRect().width")))
    inf = await pg.evaluate("document.getElementById('tinfo').textContent")
    ok('phénomène : barre de longueur constante, informations sous la barre', len(ws) == 1 and 'Jupiter à' in inf, [sorted(ws), inf[:40]])
    await pg.evaluate("sl.value=sl.min; drawDetail()"); await pg.click('#tlabel'); await pg.wait_for_timeout(200)
    nb = await pg.evaluate("document.querySelectorAll('#tlabel .pevDV').length")
    await pg.evaluate("document.querySelector('#tlabel .pevDV[data-v=h]').focus()"); await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(300)
    lo = await pg.evaluate("[+sl.value, +sl.min]"); await pg.keyboard.press('ArrowUp'); await pg.wait_for_timeout(300); up = await pg.evaluate("+sl.value"); await pg.keyboard.press('Escape')
    ok('phénomène : éditeur heure/min/s, limité à l’intervalle', nb == 3 and lo[0] == lo[1] and up > lo[1], [nb, lo, up])
    await pg.select_option('#speedSel', 'real'); await pg.evaluate("sl.value=sl.min; drawDetail()"); await pg.click('#playBtn'); await pg.wait_for_timeout(2000); await pg.click('#playBtn')
    d = await pg.evaluate("+sl.value-sl.min"); ok('phénomène : vitesse réelle (≈ 2 s → 2/60 min)', 0.01 < d < 0.06, d)
    await pg.select_option('#speedSel', '1'); ok('phénomène : sans erreur', not pg.errs, pg.errs[:2]); await ctx.close()
    # Mars : plage limitée à « Mars observable » et « Nuit entière »
    ctx, pg = await page(b, f'{U}?planet=mars&lang=fr'); await pg.wait_for_timeout(1500)
    r = await pg.evaluate("(()=>{ RANGE='seq'; openDetail(EV.find(q=>q.f==='SYR'&&q.t2>NOW)); return [[...document.querySelectorAll('#rangeSel option')].map(o=>o.value).join(','), RANGE]; })()")
    ok('Mars : plage observable / nuit entière seulement', r == ['obs,night', 'obs'], r); await ctx.close()
    # ordre de profondeur : Europe (plus proche) dessinée après Ganymède le 20/12 à 04:01 UT
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr'); await pg.wait_for_timeout(1500)
    r = await pg.evaluate("zOrd(moonsLow(Date.UTC(2026,11,20,4,1))).map(([o,i])=>i+1).join('')")
    ok('satellites : ordre de dessin du plus lointain au plus proche', r.index('3') < r.index('2'), r); await ctx.close()
    # plein écran à 1:1 : l’image se déplace et ne se recentre pas en repassant par 1:1
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr&t=2026-12-16T02:00Z')
    await pg.evaluate("fsOpen(document.getElementById('jnCv'))"); await pg.wait_for_timeout(800)
    cvh = lambda: pg.evaluate("(()=>{ const c=document.getElementById('jnCv'); const d=c.getContext('2d').getImageData(c.width/2|0,c.height/2|0,1,1).data; return [ZMS.jnCv.z,ZMS.jnCv.u,d[0]+d[1]+d[2]]; })()")
    a0 = await cvh(); bb = await (await pg.query_selector('#jnCv')).bounding_box()
    await pg.mouse.move(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.mouse.down(); await pg.mouse.move(bb['x'] + bb['width'] * 0.95, bb['y'] + bb['height'] / 2, steps=8); await pg.mouse.up(); await pg.wait_for_timeout(400)
    a1 = await cvh(); ok('plein écran 1:1 : l’image se déplace', a1[0] == 1 and abs(a1[1]) > 0.5 and abs(a1[2] - a0[2]) > 30, [a0, a1]); await ctx.close()
    # « … cette nuit » : la barre et l’heure gardent leur place (lecture, passage de minuit)
    for pl, P in (('jupiter', 'jn'), ('mars', 'mn')):
        ctx, pg = await page(b, f'{U}?planet={pl}&lang=fr&t=2026-12-16T21:00Z')
        M = lambda: pg.evaluate(f"(()=>{{ const s=document.getElementById('{P}Sl').getBoundingClientRect(), r=document.getElementById('{P}Time').getBoundingClientRect(); return [Math.round(s.width),Math.round(r.top-s.top)]; }})()")
        res = []
        for v in (20, 500, 980):
            await pg.evaluate("(()=>{ const sl=document.getElementById('%sSl'); sl.value=%d; sl.dispatchEvent(new Event('input')); })()" % (P, v)); await pg.wait_for_timeout(80); res.append(await M())
        await pg.click(f'#{P}Play'); await pg.wait_for_timeout(300); res.append(await M()); await pg.click(f'#{P}Play')
        ok(f'{pl} : barre de temps et heure stables (lecture, minuit)', len(set(map(tuple, res))) == 1, res); await ctx.close()
    # animation d’un phénomène en plein écran : barre de longueur constante, informations sur une ligne en dessous
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr')
    await pg.evaluate("openDetail(EV.find(q=>q.k==='OC'&&q.tm>Date.parse('2026-12-01')))"); await pg.wait_for_timeout(1000)
    await pg.evaluate("fsOpen(document.getElementById('cv1'))"); await pg.wait_for_timeout(800); ws = set()
    for v in (0, 0.25, 0.5, 0.75, 1):
        await pg.evaluate("(()=>{sl.value=+sl.min+(%s)*(sl.max-sl.min); drawDetail();})()" % v); await pg.wait_for_timeout(120)
        ws.add(tuple(await pg.evaluate("[Math.round(document.getElementById('fsSl').getBoundingClientRect().width),document.getElementById('fsInfo').textContent.length>10]")))
    ok('phénomène plein écran : barre constante, informations en dessous', len(ws) == 1 and list(ws)[0][1], ws); await ctx.close()
    # temps réel hors de la période d’observation : « ◐ observable » l’emporte
    for pl, P in (('jupiter', 'jn'), ('mars', 'mn')):
        ctx, pg = await page(b, f'{U}?planet={pl}&lang=fr', now='2026-12-15T11:30:00Z')
        await pg.click(f'#{P}Live'); await pg.wait_for_timeout(600); await pg.click(f'#{P}Rg'); await pg.wait_for_timeout(3800)
        s = await pg.evaluate(f"[document.getElementById('{P}Live').classList.contains('on')?'rt':document.getElementById('{P}Spd').value,document.getElementById('{P}Rg').dataset.rg,+document.getElementById('{P}Sl').value]")
        ok(f'{pl} : en temps réel de jour, « ◐ observable » passe à la période d’observation', s == ['1', 'obs', 0] or (s[0] != 'rt' and s[1:] == ['obs', 0]), s); await ctx.close()
    # mémoire de date par planète
    ctx, pg = await page(b, f'{U}?planet=jupiter&t=2027-01-01T20:00Z')
    async def go(i):
        await pg.click('#' + i); await pg.wait_for_load_state('load'); await pg.wait_for_timeout(2500); return pg.url.split('?')[1]
    m1 = await go('pM'); await pg.evaluate("pevSetUrl('mars',Date.UTC(2026,11,28,21,0))"); j = await go('pJ'); m2 = await go('pM')
    ok('changement de planète : chaque planète garde sa date', '&t=' not in m1 and '2027-01-01T20:00Z' in j and '2026-12-28T21:00Z' in m2, [m1, j, m2])
    await ctx.close()
    # saisie de date au clavier
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr', now=None)
    el = await pg.query_selector('#jnDate'); await el.scroll_into_view_if_needed(); await el.click(position={'x': 8, 'y': 10})
    await pg.keyboard.type('05062025', delay=150); await pg.wait_for_timeout(2000)   # pas deux chiffres identiques de suite : le robot de test en perd parfois un
    v = await el.input_value(); ok('date tapée au clavier jusqu’au bout', v in ('2025-05-06', '2025-06-05'), v); await ctx.close()
    # orientation du téléphone en plein écran
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr', mob=True)
    await pg.evaluate("window.__l=[]; try{ Object.defineProperty(screen.orientation,'lock',{value:o=>{window.__l.push(o);return Promise.resolve()},configurable:true}); Object.defineProperty(screen.orientation,'unlock',{value:()=>window.__l.push('unlock'),configurable:true}); }catch(e){}")
    await pg.evaluate("fsOpen(document.getElementById('jnCv'))"); await pg.wait_for_timeout(1000)
    ok('plein écran téléphone : pas de verrouillage automatique en paysage', await pg.evaluate("window.__l.length===0"))
    ok('plein écran téléphone : barre sans débordement', await pg.evaluate("(()=>{const b=document.getElementById('fsBar');return b.scrollWidth<=b.clientWidth})()"))
    await ctx.close()

# ---------- 5. calage de l'image de la GTR sur son contour ----------
# Décidé le 27/12/2026 avec Xavier : contour = dimensions ALPO-Japan (11,7° × 8,5°) à la latitude GRS_LAT ;
# l'image Hubble est calée sur ce contour (bords visibles centrés, vérifié à −45°, au MC et à +45°).
# Le contour fait foi : en longitude, l'image suit d'elle-même le contour (carte placée sur grsL, modèle et réglages perso compris) ;
# si GRS_LAT, la carte ou TEX_GRS_U changent, ce test échoue et indique de combien décaler la carte (c'est la projection qui s'adapte).
CALAGE = {'du': 0.333, 'dlat': 0.201, 'tol': 0.04}   # centre de la tache sur la carte − (TEX_GRS_U, GRS_LAT), en degrés
def bord_gtr(fichier, u_approx, lat_approx):
    """Centre du bord de l'ovale de la GTR sur la carte (colonne sur 512, latitude) : centre du masque rouge à mi-hauteur, trous bouchés."""
    J=np.asarray(Image.open(fichier).convert('RGB')).astype(float); H,W,_=J.shape; r=int(70*W/2048)
    u0=int(u_approx/512*W); v0=int((90-lat_approx)/180*H); win=J[v0-r:v0+r,u0-2*r:u0+2*r]
    red=ndi.gaussian_filter(win[...,0]-win[...,2],2*W/2048); m=red>0.5*(np.median(red)+np.percentile(red,99.5))
    lab,_=ndi.label(m); m=ndi.binary_fill_holes(lab==lab[r,2*r]); ys,xs=np.nonzero(m)
    u=(xs.mean()+0.5+u0-2*r)*512/W; lat=90-(ys.mean()+0.5+v0-r)*180/H
    return u, lat, (xs.max()-xs.min()+1)*360/W, (ys.max()-ys.min()+1)*180/H

async def t_calage(b, U):
    print('5. Calage de l\'image de la GTR sur son contour')
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr')
    c = await pg.evaluate("""()=>({u:TEX_GRS_U, lat:GRS_LAT, g:drawGRS0.toString(), j:jupiter.toString()})""")
    await ctx.close()
    ok('contour GTR : 11,7° × 8,5° (ALPO-Japan)', '5.85*Math.cos' in c['g'] and '4.25*Math.sin' in c['g'] and 'GRS_LAT' in c['g'])
    ok('image GTR placée sur la longitude du contour (grsL)', 'TEX_GRS_U*T.w/512-(cmII(DRAW_TS)-grsL(DRAW_TS))' in c['j'])
    u, lat, _, _ = bord_gtr(os.path.join(SITE, 'tex', 'jupiter-2k.jpg'), c['u'], c['lat'])
    du = (u - c['u']) * 360 / 512; dl = lat - c['lat']
    ok(f"image GTR calée en longitude ({du:+.3f}° pour {CALAGE['du']:+.3f}°)", abs(du - CALAGE['du']) <= CALAGE['tol'],
       f"mettre TEX_GRS_U à {u - CALAGE['du'] * 512 / 360:.2f}")
    ok(f"image GTR calée en latitude ({dl:+.3f}° pour {CALAGE['dlat']:+.3f}°)", abs(dl - CALAGE['dlat']) <= CALAGE['tol'],
       f"décaler la carte de Jupiter de {abs(dl - CALAGE['dlat']):.2f}° vers le {'sud' if dl > CALAGE['dlat'] else 'nord'}")

async def t_eclipses(b, U):
    print('6. Éclipses par Jupiter calées sur l\'IMCCE (premier contact et fin, à 1 s près)')
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr')
    r = await pg.evaluate("""()=>{ const out={n:0,bad:[],maxd:0,nod:0,tot:0};
      const uw=(s,t)=>{ const g=satOcc(s,t), P=g.C, J=g.JD, PJ=[P[0]+J[0],P[1]+J[1],P[2]+J[2]], dJ=Math.hypot(...PJ), SM=g.SM, toJ=PJ.map(v=>-v/dJ), d=SM[0]*toJ[0]+SM[1]*toJ[1]+SM[2]*toJ[2], cr=Math.hypot(SM[1]*toJ[2]-SM[2]*toJ[1],SM[2]*toJ[0]-SM[0]*toJ[2],SM[0]*toJ[1]-SM[1]*toJ[0]); return [Math.atan2(cr,d)-Math.asin(1/dJ), P[3]/dJ]; };
      D.je.forEach((r,i)=>{ for(const k of [0,1]){ const c=r[1+k], du=((D.jed||[])[i]||[])[k]; if(c==null||!(du>0)) continue; out.tot++; const h=du*30000;
        if(!jeWarpOf(i,k)){ out.nod++; continue; } out.n++;
        for(const tc of [c-h,c+h]){ const [u,aT]=uw(r[0],tc), [u2]=uw(r[0],tc+1000), sec=Math.min(Math.abs(u-aT),Math.abs(u+aT))/Math.abs(u2-u); out.maxd=Math.max(out.maxd,sec); if(sec>1) out.bad.push([r[0],new Date(tc).toISOString(),+sec.toFixed(2)]); } } });
      return out; }""")
    await ctx.close()
    ok(f"éclipses : {r['n']} entrées/sorties de l'IMCCE calées (sur {r['tot']})", r['tot'] > 0 and r['nod'] == 0, f"{r['nod']} sans calage")
    ok(f"éclipses : contacts dessinés aux instants de l'IMCCE (écart max {r['maxd']:.2f} s)", not r['bad'], r['bad'][:4])
    q = await page_eval_jehid(b, U)
    ok(f"éclipses à un bout caché : barre arrêtée au passage derrière Jupiter ({q['n']} cas)", q['n'] > 0 and not q['bad'], q['bad'][:4])

async def page_eval_jehid(b, U):
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr')
    q = await pg.evaluate("""()=>{ const out={n:0,bad:[]};
      D.je.forEach(r=>{ if((r[1]!=null)===(r[2]!=null)) return; const s=r[0], hid=ts=>{ const o=moonsLow(ts)[s-1]; return o.z>0&&o.x*o.x+(o.y*FLAT)**2<1; };
        const [p,q]=jeInt(r), e=r[1]!=null?q:p; out.n++; if(!hid(e)) out.bad.push([s,new Date(r[1]??r[2]).toISOString().slice(0,16)]); });
      return out; }""")
    await ctx.close(); return q

async def t_saisons(b, U):
    print('7. Autres saisons : fichiers de l\'IMCCE (transits, ombres, éclipses) et calage des éclipses à 1 s près')
    import glob, os, json as _j
    labs = sorted(os.path.basename(f)[8:-5] for f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'mars', 'pubsite', 'saisons', 'jupiter-*.json')))
    ok(f"saisons : {len(labs)} fichiers", len(labs) >= 18, labs)
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr')
    bad = []; n = 0; nj = 0
    for lab in labs:
        r = await pg.evaluate("""async lab=>{ const F=await seasLoad(lab); if(!F) return {err:'chargement'}; if(D.meta&&F.B>D.meta.T0&&F.A<D.meta.T0+D.meta.NDAYS*DAY) return {skip:1};
          const opp=(F.A+F.B)/2, A=nightStartOf(opp); GEN.A=null; jnGen(A); const out={src:GEN.src,bad:[],nt:0,nj:0};
          const q=x=>x==null?null:F.T0+x*100;
          for(const e of GEN.ev){ if(e.k==='TR'){ out.nt++; const r=F.tr.find(r=>r[0]===e.sh&&r[1]===e.s&&Math.abs(q(r[2])-e.t1)<1000); if(!r||Math.abs((q(r[2])-r[4]*30000)-e.f1)>1000) out.bad.push(['TR',e.s,new Date(e.t1).toISOString()]); } }
          const uw=(s,t)=>{ const g=satOcc(s,t), P=g.C, J=g.JD, PJ=[P[0]+J[0],P[1]+J[1],P[2]+J[2]], dJ=Math.hypot(...PJ), SM=g.SM, toJ=PJ.map(v=>-v/dJ), d=SM[0]*toJ[0]+SM[1]*toJ[1]+SM[2]*toJ[2], cr=Math.hypot(SM[1]*toJ[2]-SM[2]*toJ[1],SM[2]*toJ[0]-SM[0]*toJ[2],SM[0]*toJ[1]-SM[1]*toJ[0]); return [Math.atan2(cr,d)-Math.asin(1/dJ), P[3]/dJ]; };
          GEN.je.forEach(row=>{ const i=D.je.indexOf(row); for(const k of [0,1]){ const c=row[1+k], du=(D.jed[i]||[])[k]; if(c==null||!(du>0)) continue; if(!jeWarpOf(i,k)) { out.bad.push(['JE sans calage',row[0],new Date(c).toISOString()]); continue; } out.nj++; const h=du*30000;
            for(const tc of [c-h,c+h]){ const [u,aT]=uw(row[0],tc), [u2]=uw(row[0],tc+1000), sec=Math.min(Math.abs(u-aT),Math.abs(u+aT))/Math.abs(u2-u); if(sec>1) out.bad.push(['JE',row[0],new Date(tc).toISOString(),+sec.toFixed(2)]); } } });
          return out; }""", lab)
        if r.get('skip'): continue
        if r.get('err') or r.get('src') != 'imcce': bad.append([lab, r]); continue
        n += r['nt']; nj += r['nj']; bad += [[lab] + x for x in r['bad']]
    await ctx.close()
    ok(f"saisons : nuit de l'opposition de chaque saison aux heures de l'IMCCE ({n} transits/ombres, {nj} contacts d'éclipse calés)", n > 0 and not bad, bad[:5])

async def t_calsaisons(b, U):
    print('8. Calendrier : navigation entre les saisons 2016-2035')
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr')
    r = await pg.evaluate("""async ()=>{ const out={bad:[],n:0}, je0=D.je.length, tr0=TRL.length;
      for(const lab of SEAS_LABS){ if(lab===EMB_LAB) continue; await seasLoad(lab); calSeason(lab); const nTR=EV.filter(e=>e.k==='TR').length, nJE=EV.filter(e=>e.k==='JE').length, nG=EV.filter(e=>e.k==='GTR').length;
        if(CS.lab!==lab||nTR<500||nJE<200||nG<500||!shown.length||!CS.marks.length) out.bad.push([lab,CS.lab,nTR,nJE,nG,shown.length]); out.n++; }
      calSeason(null); if(EV!==EV0||D.je.length!==je0||TRL.length!==tr0) out.bad.push(['retour',D.je.length,je0,TRL.length,tr0]); return out; }""")
    await ctx.close()
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr')
    q = await pg.evaluate("""()=>{ const D0=EV0.filter(e=>e.k==='DT'), G=dtFromTR(EV0.filter(e=>e.k==='TR'),o=>o); const bad=D0.filter(e=>!G.some(g=>g.cat===e.cat&&Math.abs(g.t1-e.t1)<120000&&Math.abs(g.t2-e.t2)<120000)).map(e=>new Date(e.t1).toISOString().slice(0,16)+' '+e.cat); return {n:D0.length,g:G.length,bad}; }""")
    await ctx.close()
    ok(f"transits multiples des autres saisons : la règle redonne les {q['n']} de la saison intégrée à 2 min près", q['n'] == q['g'] and not q['bad'], q)
    ok(f"calendrier : {r['n']} autres saisons affichées (transits, éclipses, GTR, opposition), retour à la saison intégrée sans reste", r['n'] >= 18 and not r['bad'], r['bad'][:4])

# ---------- 9. Saturne (page intégrée dans le cadre commun) ----------
async def t_saturne(b, U):
    print('9. Saturne : cadre commun, 9 langues, contacts IMCCE, phénomènes des anneaux, textures des satellites, clics')
    for L in LANGS:
        ctx, pg = await page(b, f'{U}?planet=saturn&lang={L}', now=None)
        await pg.wait_for_timeout(2500)
        r = await pg.evaluate("""()=>({jn:getComputedStyle(document.getElementById('jnPanel')).display!=='none', sn:getComputedStyle(document.getElementById('snPanel')).display,
            lab:CS.lab, ev:EV.length, miss:[...MISSING].filter(k=>/Saturne|anneau|Titan|Japet|Rhéa|Dioné|Téthys|Encelade|Mimas|division|0,1″|B′/.test(k)).slice(0,5),
            undef:EV.filter(e=>e.k==='DR'&&/undefined/.test(e.nm||'')).length, fix:document.querySelectorAll('.fbar2 button').length, sat:document.querySelectorAll('#fSat .chip').length,
            hyp:EV.filter(e=>e.s===7||e.s2===7).length, crit:!!document.getElementById('satCrit'), tex:!!document.getElementById('satTexSrc')})""")
        ok(f"Saturne ({L}) : cadre commun, saison {r['lab']}, {r['ev']} phénomènes, aucune traduction manquante, aucune date des anneaux sans nom",
           r['jn'] and r['sn'] == 'none' and r['ev'] > 100 and not r['miss'] and r['undef'] == 0 and r['fix'] == 7 and r['sat'] == 6 and r['hyp'] == 0 and r['crit'] and r['tex'] and not pg.errs, [r, pg.errs[:2]])
        await ctx.close()
    ctx, pg = await page(b, f'{U}?planet=saturne&lang=fr&test=1', now=None)
    for _ in range(60):
        r = await pg.evaluate('window.SAT_TEST||null')
        if r: break
        await pg.wait_for_timeout(1000)
    ok(f"Saturne : contacts dessinés aux instants de l'IMCCE ({r['n'] if r else 0} contacts, écart max {r['max']:.2f} s)" if r else "Saturne : contacts IMCCE", bool(r) and r['ok'] and r['n'] > 500 and r['max'] < 1, (r or {}).get('bad', '')[:4] if r else 'pas de résultat')
    # textures : Japet sombre à l'élongation est (hémisphère avant), clair à l'élongation ouest ; Dioné : terrains filamenteux (arrière) à l'ouest
    q = await pg.evaluate("""async()=>{ const D=window.SATD; const lum=async u=>{ const im=new Image(); await new Promise(r=>{ im.onload=r; im.src=u; }); const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const x=c.getContext('2d'); x.drawImage(im,0,0); const d=x.getImageData(0,0,c.width,c.height).data; const W=c.width/7; const out=[]; for(let k=0;k<7;k++){ let s=0,n=0; for(let y=10;y<130;y++) for(let xx=Math.round(k*W)+10;xx<Math.round(k*W)+130;xx++){ const o=4*(y*c.width+xx); s+=d[o]+d[o+1]+d[o+2]; n++; } out.push(s/n); } return out; };
        const a=await lum(D.sheet(Date.parse('2026-10-04T22:00:00Z'),60)), b=await lum(D.sheet(Date.parse('2027-01-20T18:00:00Z'),60)); return {a,b}; }""")
    ok('Saturne : textures des satellites dessinées, Japet clair à l’ouest (hémisphère arrière) et sombre à l’est (Cassini Regio)', q and min(q['a'][:6]) > 40 and q['a'][6] > 2 * q['b'][6], q)
    await ctx.close()
    ctx, pg = await page(b, f'{U}?planet=jupiter&lang=fr', now=None)
    await pg.wait_for_timeout(2000)
    jg = await pg.evaluate("""()=>{ const o={}; for(const k of ['TR','DT','GTR','EC']){ const e=EV.find(e=>e.k===k&&e.t1>Date.now()+2*86400000); if(!e) continue; document.getElementById('detail').style.display='none'; openDetail(e);
        const ts=JN.w[0]+(JN.w[1]-JN.w[0])*(+document.getElementById('jnSl').value)/1000; o[k]={det:document.getElementById('detail').style.display, d:Math.abs(ts-evGoTime(e))}; } return o; }""")
    await ctx.close()
    ok("Jupiter : clic sur un phénomène non mutuel = son heure dans « Jupiter cette nuit » ; phénomène mutuel = fenêtre d'animation",
       all(jg.get(k, {}).get('det') == 'none' and jg[k]['d'] < 120000 for k in ('TR', 'DT', 'GTR')) and jg.get('EC', {}).get('det') == 'block', jg)

async def t_nouveautes(b, U):
    print('10. Nouveautés : pluie sur une échelle unique, page allégée, bandeau de la semaine')
    for pl in ('jupiter', 'mars', 'saturn'):
        ctx, pg = await page(b, f'{U}?planet={pl}&lang=fr', now=None)
        r = await pg.evaluate("""()=>{ const H=3600000, t0=Math.floor(Date.now()/H)*H-6*H, h=[];
            for(let k=0;k<120;k++){ const reg=k<40; h.push([t0+k*H,10,0,0,10,15,reg?null:30,reg?(k%4===0?0.4:0):0.2,70,2,4,5,1,null]); }
            WXM.region={k:wxKey(),ft:Date.now(),id:'meteofrance_seamless',fill:t0+39*H,fid:'ecmwf_ifs025',vt:1,h}; WXMOD='region';
            const a=wxAt(t0+8*H), c=wxAt(t0+60*H);
            return {va:rainV(a), ta:rainTxt(a), vc:rainV(c), tc:rainTxt(c), m0:rainMm2P(0), m1:rainMm2P(0.1), m3:rainMm2P(0.3), m5:rainMm2P(0.6), sw:wxSwitchAt(t0,t0+100*H)===t0+39*H}; }""")
        ok(f"Pluie ({pl}) : mm du modèle fin et % d'ECMWF sur la même échelle, source indiquée, repère au changement",
           r['va'] == 75 and 'AROME' in r['ta'] and 'mm' in r['ta'] and r['vc'] == 30 and 'ECMWF' in r['tc'] and [r['m0'], r['m1'], r['m3'], r['m5']] == [0, 50, 75, 100] and r['sw'] and not pg.errs, [r, pg.errs[:2]])
        await ctx.close()

    # page allégée : données chargées à part, seulement celles de la planète et de la langue ; répertoire des localités à la demande
    ctx, pg = await page(b, f'{U}?lang=de', now=None)
    await pg.wait_for_timeout(2500)
    r = await pg.evaluate("""async()=>{ const sc=[...document.scripts].map(s=>s.src).filter(Boolean).map(s=>s.split('/').pop().split('.')[0]);
        const s=document.getElementById('siteQ'); s.focus(); s.value='Liers'; s.dispatchEvent(new Event('input')); await new Promise(r=>setTimeout(r,1500));
        return {sc, pl:PLANET, gz:!!GZ, sug:document.getElementById('siteSug').textContent.slice(0,80), inl:!!document.getElementById('gaz')}; }""")
    ok(f"Page allégée : seules les données utiles sont chargées ({', '.join(r['sc'])}) ; répertoire des localités chargé à part, recherche de lieu opérationnelle",
       'i18n-de' in r['sc'] and 'i18n-en' not in r['sc'] and r['gz'] and 'Liers' in r['sug'] and not r['inl'] and not pg.errs, [r, pg.errs[:2]])
    await ctx.close()

    # bandeau « À observer cette semaine » : 3 planètes, lignes cliquables, occultation de Saturne du 4 janvier 2025 calculée pour Liège
    for pl in ('jupiter', 'mars', 'saturn'):
        ctx, pg = await page(b, f'{U}?planet={pl}&lang=en', now='2026-12-30T19:00:00Z')
        await pg.wait_for_timeout(1500)
        r = await pg.evaluate("""()=>{ const e=document.getElementById('semBar'); e.querySelector('.semtg').click(); const rows=e.querySelectorAll('.semrow').length;
            const occ=SEM.data.rappr.pm.filter(r=>new Date(r[0]*60000).toISOString().startsWith('2025-01-04')).map(semMoon)[0];
            return {vis:getComputedStyle(e).display!=='none', rows, txt:e.innerText.slice(0,200), occ:occ&&occ.occ, ta:occ&&occ.ta&&new Date(occ.ta).toISOString().slice(11,16), miss:[...MISSING].filter(k=>/cette semaine|Ombre de|rare|ciel annoncé|Occultation/.test(k))}; }""")
        ok(f"Bandeau de la semaine ({pl}) : {r['rows']} lignes, traduit ; occultation de Saturne du 4 janv. 2025 à Liège : disparition {r['ta']} TU (Paris : 17h23 TU selon Stelvision)",
           r['vis'] and r['rows'] >= 3 and not r['miss'] and r['occ'] and r['ta'] and '17:2' <= r['ta'] <= '17:35' and not pg.errs, [r, pg.errs[:2]])
        await ctx.close()

async def main():
    os.makedirs(REF, exist_ok=True)
    srv, U = serveur()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=GL)
        for t in (t_pages, t_calculs, t_images, t_scenarios, t_calage, t_eclipses, t_saisons, t_calsaisons, t_saturne, t_nouveautes):
            if SEUL and t.__name__ not in SEUL: continue
            try: await t(b, U)
            except Exception as e: ok(f'{t.__name__} : exécution', False, repr(e)[:300])
        await b.close()
    srv.shutdown()
    n = sum(1 for r in RES if not r[1])
    print(f'\n{len(RES)-n}/{len(RES)} tests réussis' + ('' if not n else f' — {n} ÉCHEC(S) :'))
    for r in RES:
        if not r[1]: print('  ✗', r[0], '—', r[2])
    sys.exit(1 if n else 0)

if __name__ == '__main__':
    asyncio.run(main())
