#!/usr/bin/env python3
"""Ajoute des clés à la section [page] (ou [mars]) de textes.txt depuis un fichier .py contenant K = [(fr, {en:..,..}), ...]."""
import sys, os, runpy
ICI=os.path.dirname(os.path.abspath(__file__)); T=os.path.join(ICI,'..','textes.txt')
src, sec = sys.argv[1], (sys.argv[2] if len(sys.argv)>2 else 'page')
K=runpy.run_path(src)['K']; L=['en','nl','de','ja','es','it','zh','pt']
txt=open(T,encoding='utf-8').read()
esc=lambda v:v.replace('\\','\\\\').replace('\n','\\n')
have=set(l[2:] for l in txt.split('\n') if l.startswith('@ '))
blk=''
for fr,tr in K:
    if esc(fr) in have: print('déjà :',fr[:60]); continue
    miss=[l for l in L if l not in tr]; assert not miss,(fr,miss)
    blk+='@ '+esc(fr)+'\n'+''.join(f'{l}: {esc(tr[l])}\n' for l in L)+'\n'
if sec=='page': i=txt.index('\n[mars]\n')+1; txt=txt[:i]+blk+txt[i:]
else: txt=txt.rstrip('\n')+'\n\n'+blk
open(T,'w',encoding='utf-8').write(txt); print('ajouté',blk.count('\n@ ')+ (1 if blk.startswith('@') else 0))
