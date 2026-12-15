import json
L=['en','nl','de','ja']; NEW=['es','it','zh','pt']; out={l:{} for l in L+NEW}
for line in open('i18n_ui.txt',encoding='utf-8'):
    line=line.rstrip('\n')
    if not line: continue
    p=line.split('¦')
    for i,l in enumerate(L): out[l][p[0]]=p[i+1]
order=json.load(open('keys_order.json',encoding='utf-8'))
for l in NEW:
    for x in open(f'tr_{l}.txt',encoding='utf-8'):
        x=x.rstrip('\n')
        if not x: continue
        i,v=x.split('¦',1); out[l][order[int(i)]]=v
ALL=['en','nl','de','ja','es','it','zh','pt']
for line in open('i18n_ui2.txt',encoding='utf-8'):
    line=line.rstrip('\n')
    if not line: continue
    p=line.split('¦'); assert len(p)==9,line
    for i,l in enumerate(ALL): out[l][p[0]]=p[i+1]
for f in ['i18n_html_m21.py','i18n_html_en_nl.py','i18n_html_de_ja.py','i18n_html_es_it.py','i18n_html_zh_pt.py']:
    g={}; exec(open(f,encoding='utf-8').read(),g)
    for l,dct in g['H'].items():
        for k,v in dct.items(): out[l]['h:'+k]=v
g={}; exec(open('i18n_m30.py',encoding='utf-8').read(),g)
for key,M in (('h:m10',g['M10']),('h:m19',g['M19'])):
    for l,(a,b,n) in M.items():
        v=out[l][key]; i=v.index(a); j=v.index(b,i); out[l][key]=v[:i]+n+v[j:]
for l,v in g['M30'].items(): out[l]['h:m30']=v
for l,v in g['M31'].items(): out[l]['h:m31']=v
for l,v in g['M32'].items(): out[l]['h:m32']=v
for l,v in g['M33'].items(): out[l]['h:m33']=v
for l,v in g['M25ADD'].items(): out[l]['h:m25']=out[l]['h:m25']+v
for fo,fn in g['SHA']['fr']:
    for k in [k for k in list(out['en']) if fo in k]:
        nk=k.replace(fo,fn)
        for l in L+NEW:
            v=out[l].get(k)
            if v is None: continue
            for o,n in g['SHA'][l]: v=v.replace(o,n)
            out[l][nk]=v
for l,(o,n) in g['M7'].items():
    assert o in out[l]['h:m7'],l; out[l]['h:m7']=out[l]['h:m7'].replace(o,n)
keys=json.load(open('keys_all.json',encoding='utf-8'))
ref=set(out['en'])
for l in L+NEW:
    miss=[k for k in ref if k not in out[l]]
    print(l,len(out[l]),'manquants',miss[:5])
json.dump(out,open('i18n.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
