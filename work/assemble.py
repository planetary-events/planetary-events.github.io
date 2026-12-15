#!/usr/bin/env python3
"""Assemble work/template.html (modèle commun de la page) à partir des modules de work/src/, dans l’ordre de src/ORDRE.txt.
template.html est un fichier produit : modifier les modules de src/, pas template.html."""
import os
ICI = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(ICI, 'src')
ordre = [l.strip() for l in open(os.path.join(S, 'ORDRE.txt'), encoding='utf-8') if l.strip()]
txt = ''.join(open(os.path.join(S, f), encoding='utf-8').read() for f in ordre)
open(os.path.join(ICI, 'template.html'), 'w', encoding='utf-8').write(txt)
print(f'modèle assemblé : {len(ordre)} modules, {txt.count(chr(10))} lignes')
