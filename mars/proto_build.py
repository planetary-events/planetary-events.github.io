# Construit la page Planetary Events (Jupiter et Mars) à partir du modèle commun work/template.html.
# Le modèle contient déjà tout le code commun, y compris les conditions propres à Mars (MARS, PLANET) ;
# ce script n’y fait plus que des insertions, aux quatre repères /*@…@*/ et <!--@…@--> :
#   MARS_LAYER (mars_layer.js), MNPANEL (panneau « Mars cette nuit » et campagne), JS_END (fin du script Mars), MDATA (données Mars) ;
# puis il remplace /*DATA*/, /*I18N*/, /*TEX*/… par les données et écrit proto/index.html.
import json, os, base64, shutil, re
W='/home/claude/work'; M='/home/claude/mars'; SA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','saturne')
s=open(W+'/template.html',encoding='utf-8').read()
for _k in ('/*@MARS_LAYER@*/','<!--@MNPANEL@-->','/*@JS_END@*/','<!--@MDATA@-->'): assert s.count(_k)==1, _k

s=s.replace('/*@MARS_LAYER@*/',open(M+'/mars_layer.js',encoding='utf-8').read()+'\n'+open(SA+'/integ/sat-layer.js',encoding='utf-8').read(),1)   # couches Mars et Saturne juste après la lecture des données   # couche Mars (mars_layer.js) juste après la lecture des données
# panneau de la campagne (Mars) après « Ce soir »
camp=open(M+'/src/campagne.html',encoding='utf-8').read()
MNPANEL=open(M+'/src/panneau-mars.html',encoding='utf-8').read()
s=s.replace('<!--@MNPANEL@-->',MNPANEL+camp+open(SA+'/integ/panneaux.html',encoding='utf-8').read(),1)   # + anciens panneaux de Saturne (cachés)   # panneau « Mars cette nuit » et campagne
mmeth=open(M+'/src/methodes-mars.html',encoding='utf-8').read()
LEGEND=open(M+'/src/legende.html',encoding='utf-8').read()
js_end=open(M+'/src/fin-mars.js',encoding='utf-8').read().replace('__MMETH__',json.dumps(mmeth,ensure_ascii=False)).replace('__LEG__',json.dumps(LEGEND,ensure_ascii=False))
s=s.replace('/*@JS_END@*/',js_end+'\n'+open(SA+'/integ/fin-saturne.js',encoding='utf-8').read(),1)   # fin du script propre à Mars, puis Saturne
# données Mars
evs=json.load(open(M+'/mars_ev.json'))
for e in evs:
    m=re.match(r'Phase maximale : angle de phase ([\d.]+)°, (\d+) % éclairé, défaut ([\d.]+)″',e['n'])
    if m: e['n']='Phase maximale : angle de phase {0}°, {1} % éclairé, défaut {2}″'; e['a']=[[float(m[1]),1],[float(m[2]),0],[float(m[3]),2]]
    m=re.match(r'Plus courte distance Terre–Mars \(([\d.]+) ua, ([\d.]+) millions de km\)',e['n'])
    if m: e['n']='Plus courte distance Terre–Mars ({0} ua, {1} millions de km)'; e['a']=[[float(m[1]),3],[float(m[2]),1]]
md={'e':json.load(open(M+'/mars_eph.json')),'ev':evs,'mo':json.load(open(M+'/moons/moons.json'))}
EVKEYS=sorted({e['n'] for e in evs})
MI=json.load(open(M+'/mars_i18n.json',encoding='utf-8'))
import numpy as np
_S=np.load(M+'/mag/strong.npy'); _M=np.load(M+'/mag/main.npy')
_b64=lambda A: base64.b64encode(np.packbits(A.astype(np.uint8).ravel()).tobytes()).decode()
_cells=[]
lat1=89.5-np.arange(180)
for la0 in np.arange(90,-90,-2.5):
    rows=[k for k in range(180) if la0-2.5<lat1[k]<la0]
    for lo0 in range(0,360,5):
        sub=_M[np.ix_(rows,list(range(lo0,lo0+5)))]; f=sub.mean() if len(rows) else 0
        if f>0: la=la0-1.25; _cells.append([round(float(la),2),(360-(lo0+2.5))%360,round(float(f*np.cos(np.radians(la))),4)])
MAGZ={'s':_b64(_S),'m':_b64(_M),'c':_cells}
print('cellules zone',len(_cells))
# données Saturne (éphémérides, anneaux) : profils de Björn Jónsson par défaut (autorisation écrite du 30 déc. 2026), données NASA avec SAT_RINGS=nasa
_nasa=os.environ.get('SAT_RINGS')=='nasa'
SATDATA=''.join(f'\n<script id="{k}" type="application/json">'+open(SA+'/'+f,encoding='utf-8').read()+'</script>' for k,f in (('stab','ltab_sat.json'),('rtau','rings_tau.json'),('rcol','rings_col_nasa.json' if _nasa else 'rings_col.json'),('rbjj','rings_nasa.json' if _nasa else 'rings_bjj.json')))+'\n<script id="rset" type="application/json">"%s"</script>'%('nasa' if _nasa else 'bjj')+'\n<script id="rappr" type="application/json">'+open('/home/claude/work/rappr.json').read()+'</script>'+'\n<script id="rares" type="application/json">'+open('/home/claude/work/rares.json').read()+'</script>'
s=s.replace('<!--@MDATA@-->',SATDATA+'<!--@MDATA@-->',1)
s=s.replace('<!--@MDATA@-->','\n<script id="mdata" type="application/json">'+json.dumps(md,separators=(',',':'),ensure_ascii=False)+'</script>\n<script id="magz" type="application/json">'+json.dumps(MAGZ,separators=(',',':'))+'</script>\n<script id="mi18n" type="application/json">'+json.dumps(MI,ensure_ascii=False).replace('</','<\\/')+'</script>',1)   # données Mars, champ magnétique, traductions Mars

# assemblage (comme build.py) avec la texture de Mars en plus
tex=json.load(open(W+'/tex.json')); tex['m']='data:image/jpeg;base64,'+base64.b64encode(open(M+'/mtex/mars-lo.jpg','rb').read()).decode(); tex['mg']='data:image/png;base64,'+base64.b64encode(open(M+'/mag/mars_mag.png','rb').read()).decode()
out=s.replace('/*DATA*/',open(W+'/data2.json',encoding='utf-8').read().replace('</','<\\/')).replace('/*I18N*/',open(W+'/i18n.json',encoding='utf-8').read().replace('</','<\\/'))\
 .replace('/*OBSAPI*/','https://snowy-limit-3c3cphemu-obs.xavier-meex.workers.dev').replace('/*WORLD*/',open(W+'/world-110m.json').read()).replace('/*TEX*/',json.dumps(tex)).replace('/*LTAB*/',open('/home/claude/long/ltab.json').read()).replace('/*MCORR*/',open(W+'/mcorr2.json').read()).replace('/*GAZ*/',open(W+'/gaz.json',encoding='utf-8').read().replace('</','<\\/'))
os.makedirs(M+'/proto',exist_ok=True)
open(M+'/proto/index.html','w',encoding='utf-8').write(out)
print('ok',len(out))
