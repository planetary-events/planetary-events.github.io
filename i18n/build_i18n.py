#!/usr/bin/env python3
"""Assemble les traductions à partir de la table unique i18n/textes.txt.

Écrit work/i18n.json (textes de la page) et mars/mars_i18n.json (textes propres à Mars),
et contrôle la table : clés en double (erreur), traductions manquantes, textes de la page sans traduction.
"""
import json, os, re, sys
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.join(ICI, '..')
LP = ['en', 'nl', 'de', 'ja', 'es', 'it', 'zh', 'pt']          # langues de la page (le français est le texte de référence)
LM = ['en', 'nl', 'de', 'es', 'it', 'pt', 'ja', 'zh']
unesc = lambda v: re.sub(r'\\(\\|n)', lambda m: '\n' if m.group(1) == 'n' else '\\', v)

def lire(chemin):
    sec = {}; cur = None; cle = None; erreurs = []
    for n, ligne in enumerate(open(chemin, encoding='utf-8'), 1):
        ligne = ligne.rstrip('\n')
        if not ligne or ligne.startswith('#'): continue
        m = re.fullmatch(r'\[(\w+)\]', ligne)
        if m: cur = sec.setdefault(m.group(1), {}); cle = None; continue
        if ligne.startswith('@ '):
            cle = unesc(ligne[2:])
            if cle in cur: erreurs.append(f'ligne {n} : clé en double « {cle[:60]} »')
            cur[cle] = {}; continue
        m = re.fullmatch(r'([a-z]{2}): (.*)', ligne)
        if not m or cle is None: erreurs.append(f'ligne {n} : ligne non reconnue « {ligne[:60]} »'); continue
        if m.group(1) in cur[cle]: erreurs.append(f'ligne {n} : langue {m.group(1)} en double pour « {cle[:60]} »')
        cur[cle][m.group(1)] = unesc(m.group(2))
    return sec, erreurs

def main():
    sec, err = lire(os.path.join(ICI, 'textes.txt'))
    if err: print('ERREURS dans textes.txt :'); [print(' -', e) for e in err]; sys.exit(1)
    # page
    page = {l: {} for l in LP}
    for k, tr in sec['page'].items():
        for l in LP:
            if l in tr: page[l][k] = tr[l]
    # Mars
    mars = {l: {} for l in LM}; mars['fr'] = {}; meth = {l: [] for l in LM}
    for k, tr in sec['mars'].items():
        if k.startswith('mmeth.'):
            for l in LM: meth[l].append(tr[l])
            continue
        if 'fr' in tr: mars['fr'][k] = tr['fr']
        for l in LM:
            if l in tr and tr[l] != '=': mars[l][k] = tr[l]
    for l in LM:
        mars[l]['mmeth'] = '\n'.join('<li>' + x + '</li>' for x in meth[l])
        f = mars[l].pop('foot_m', None)                                  # même ordre qu’avant : légende, méthodes, pied de page
        if f is not None: mars[l]['foot_m'] = f
    json.dump(page, open(os.path.join(RAC, 'work', 'i18n.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(mars, open(os.path.join(RAC, 'mars', 'mars_i18n.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    # contrôles
    tout = set().union(*[set(page[l]) for l in LP])
    manq = {l: sorted(tout - set(page[l])) for l in LP}; manq = {l: v for l, v in manq.items() if v}
    src = ''.join(open(os.path.join(RAC, *p), encoding='utf-8').read() for p in [('work', 'template.html'), ('mars', 'proto_build.py'), ('mars', 'mars_layer.js')])
    tk = {m.group(1).replace("\\'", "'") for m in re.finditer(r"\bt\('((?:[^'\\]|\\.)+)'", src)}
    sans = sorted(k for k in tk if k not in page['en'] and '{' not in k[:1])
    mk = {m.group(1).replace("\\'", "'") for m in re.finditer(r"\bM_\('((?:[^'\\]|\\.)+)'", src)}
    msans = sorted(k for k in mk if k not in mars['en'] and k not in sec['mars'])
    print(f"traductions : page {len(page['en'])} textes, Mars {len(sec['mars'])} textes")
    if manq: print('  traductions manquantes :', {l: len(v) for l, v in manq.items()}, '— ex.', next(iter(manq.values()))[:2])
    if sans: print(f'  textes t() de la page sans traduction ({len(sans)}) :', sans[:8])
    if msans: print(f'  textes M_() de Mars sans traduction ({len(msans)}) :', msans[:8])

if __name__ == '__main__':
    main()
