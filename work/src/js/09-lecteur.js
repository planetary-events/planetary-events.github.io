/* ---------- rendu réaliste : cartes de surface de Stellarium projetées sur les globes ---------- */
const TEX_SRC=JSON.parse(document.getElementById('tex').textContent), TEX={};
const TEX_GRS_U=177.77; // colonne (sur 512) du centre de la Grande Tache Rouge sur la carte de Jupiter (Hubble OPAL, fin 2025)
for(const k of Object.keys(TEX_SRC)){ const im=new Image(); im.onload=()=>{ try{ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const g=c.getContext('2d'); g.drawImage(im,0,0);
  TEX[k]={w:im.width,h:im.height,d:g.getImageData(0,0,im.width,im.height).data}; { const d=TEX[k].d; let r=0,gg=0,b=0,n=0; for(let i=0;i<d.length;i+=16){ r+=d[i]; gg+=d[i+1]; b+=d[i+2]; n++; } TEX[k].mc=`rgb(${r/n|0},${gg/n|0},${b/n|0})`; } if(cur&&dl.style.display==='block') drawDetail(); try{ if(window.jnRefresh) window.jnRefresh(); if(window.mnRedraw) window.mnRedraw(); }catch(_){} }catch(_){} }; im.src=TEX_SRC[k]; }
const geoCache=new Map(), offCache=new Map();
/* ---------- cartes détaillées (2048 × 1024, Celestia), chargées au premier zoom seulement ---------- */
const TEX_HI_SRC=/*TEXHI*/{j:'tex/jupiter-2k.jpg','1':'tex/io-2k.jpg','2':'tex/europa-2k.jpg','3':'tex/ganymede-2k.jpg','4':'tex/callisto-2k.jpg',m:'tex/mars-2k.jpg'}/*TEXHI*/, TEX_HI_DU={}; let TEX_HI_ST=0;
function texHiLoad(){ if(TEX_HI_ST) return; TEX_HI_ST=1; const MS=typeof MARS!=='undefined'&&MARS; for(const k of Object.keys(TEX_HI_SRC)){ if((k==='m')!==MS) continue;   /* seulement les cartes de la planète affichée */ const im=new Image(); im.onload=()=>{ try{ const c=document.createElement('canvas'); c.width=im.width; c.height=im.height; const g=c.getContext('2d'); g.drawImage(im,0,0);
  const H={w:im.width,h:im.height,d:g.getImageData(0,0,im.width,im.height).data,du:TEX_HI_DU[k]||0};
  /* niveau intermédiaire (moitié) pour les globes moyens : évite le scintillement d’une carte trop fine réduite à l’écran */
  const c2=document.createElement('canvas'); c2.width=im.width/2; c2.height=im.height/2; const g2=c2.getContext('2d'); g2.imageSmoothingEnabled=true; g2.imageSmoothingQuality='high'; g2.drawImage(im,0,0,c2.width,c2.height);
  const Mi={w:c2.width,h:c2.height,d:g2.getImageData(0,0,c2.width,c2.height).data,du:H.du};
  const ap=()=>{ if(TEX[k]){ TEX[k].hi=H; TEX[k].mid=Mi; try{ if(cur&&dl.style.display==='block') drawDetail(); if(window.jnRefresh) window.jnRefresh(); if(window.mnRedraw) window.mnRedraw(); }catch(_){} } else setTimeout(ap,300); }; ap(); }catch(_){} }; im.src=TEX_HI_SRC[k]; } }
/* carte la mieux adaptée au rayon affiché (pixels réels) : 512, 1024 ou 2048 colonnes */
function texPick(T,Rd){ let best=T; for(const c of [T,T.mid,T.hi]){ if(!c) continue; best=c; if(c.w/(2*Math.PI)>=0.85*Rd) break; } return best; }
/* chargement en arrière-plan peu après l’ouverture (sauf mode économie de données : au premier zoom ou plein écran) */
addEventListener('load',()=>setTimeout(()=>{ try{ if(navigator.connection&&navigator.connection.saveData) return; }catch(_){} texHiLoad(); },1200));
/* échantillonnage bilinéaire d'une carte (fu, fv en pixels de la carte) */
function texBil(T,fu,fv,out){ const W=T.w,H=T.h,d=T.d; fu-=0.5; fv-=0.5; let u0=Math.floor(fu); const v0=Math.floor(fv), a=fu-u0, b=fv-v0; u0=((u0%W)+W)%W; const u1=(u0+1)%W, va=Math.max(0,Math.min(H-1,v0)), vb=Math.max(0,Math.min(H-1,v0+1));
  const p00=(va*W+u0)*4,p10=(va*W+u1)*4,p01=(vb*W+u0)*4,p11=(vb*W+u1)*4;
  for(let c=0;c<3;c++) out[c]=(d[p00+c]*(1-a)+d[p10+c]*a)*(1-b)+(d[p01+c]*(1-a)+d[p11+c]*a)*b; }
/* globe texturé calculé directement en pixels de l'écran (vue zoomée) : seule la partie visible est calculée, avec la carte détaillée si elle est chargée */
const DEVC={c:null};
function texSphereDev(x,T,cx,cy,R,flat,uc,lit,sun,sat){
  const M=x.getTransform(), Mi=M.inverse(), sc=Math.hypot(M.a,M.b), TT=texPick(T,R*sc); uc=(uc*512/T.w+(TT===T?0:(TT.du||0)))*TT.w/512; const _u=0, C=M.transformPoint({x:cx,y:cy}), rd=R*sc+2;
  const X0=Math.max(0,Math.floor(C.x-rd)), Y0=Math.max(0,Math.floor(C.y-rd)), X1=Math.min(x.canvas.width,Math.ceil(C.x+rd)), Y1=Math.min(x.canvas.height,Math.ceil(C.y+rd)); if(X1<=X0||Y1<=Y0) return;
  const st=Math.max(1,Math.sqrt((X1-X0)*(Y1-Y0)/(play?3e5:8e5))), Wb=Math.ceil((X1-X0)/st), Hb=Math.ceil((Y1-Y0)/st);
  const O=DEVC; if(!O.c||O.c.width!==Wb||O.c.height!==Hb){ O.c=document.createElement('canvas'); O.c.width=Wb; O.c.height=Hb; O.g=O.c.getContext('2d'); O.im=O.g.createImageData(Wb,Hb); }
  const d=O.im.data, Ry=R/flat, TW=TT.w, TH=TT.h, px=[0,0,0], ed=R*sc/st, ia=Mi.a, ib=Mi.b, ic=Mi.c, id=Mi.d, ie=Mi.e, iff=Mi.f, P2=2*Math.PI;
  for(let j=0;j<Hb;j++){ const Yd=Y0+(j+0.5)*st; for(let i=0;i<Wb;i++){ const Xd=X0+(i+0.5)*st, o=(j*Wb+i)*4;
    const nx=(ia*Xd+ic*Yd+ie-cx)/R, ny=-(ib*Xd+id*Yd+iff-cy)/Ry, r2=nx*nx+ny*ny; if(r2>=1){ d[o+3]=0; continue; }
    const z=Math.sqrt(1-r2); texBil(TT,uc+Math.atan2(nx,z)/P2*TW,(0.5-Math.atan2(ny*flat,Math.sqrt(Math.max(1-ny*ny,1e-12)))/Math.PI)*TH,px);
    let s=0.2+0.8*Math.pow(z,0.6);
    if(sun){ const m0=nx*sun[0]+ny*sun[1]+z*sun[2], mu=Math.max(z,0.03);
      if(sat){ const e=Math.max(m0,0); s=Math.min(1.1,Math.pow(e,0.6)*Math.pow(mu,-0.4)); } else { const e=Math.max(m0+0.035,0)/1.035; s=Math.min(1.12,Math.pow(e,MNK)*Math.pow(mu,MNK-1))*MNG; } }
    d[o]=px[0]*s; d[o+1]=px[1]*s; d[o+2]=px[2]*s; d[o+3]=Math.min(255,(1-Math.sqrt(r2))*ed*255); } }
  O.g.putImageData(O.im,0,0); x.save(); x.setTransform(1,0,0,1,0,0); x.globalAlpha=lit===undefined?1:lit; x.imageSmoothingEnabled=true; x.drawImage(O.c,X0,Y0,Wb*st,Hb*st); x.restore(); }
/* ---------- zoom des animations : molette, pincement, glisser, double-clic ; 🎯 cadre et suit le phénomène ---------- */
const ZMS={}; let ZM=null, ZS=1;
function zmNew(c,redraw){ const f0=c.id==='cv1'; /* « cette nuit » : pas de suivi automatique (🎯 à la demande) ; animation d’un phénomène : suivi par défaut */ const S={f0,z:1,u:0,v:0,follow:f0,on:false,geo:null,tg:null,zmax:8,zmin:1,auto:4,cv:c,redraw,bar:null,wa:false,raf:0,lk:0,lkd:null,rot:0}; ZMS[c.id]=S; return S; }
function zmUse(c){ if(c&&ZMS[c.id]) ZM=ZMS[c.id]; return ZM; }
function zmReset(){ ZM.z=1; ZM.u=0; ZM.v=0; ZM.follow=!!ZM.f0; ZM.lkd=null; }
/* « Fixer » : l’objet choisi (1–4 : satellite ; 0 : Jupiter) reste immobile à l’écran, à l’endroit où il était quand on l’a choisi ;
   déplacer ou zoomer recale simplement ce point. Position en rayons de Jupiter, dans le repère du dessin (rotation de « … cette nuit » comprise). */
function zmLkPos(S){ S=S||ZM; const k=S&&S.lk; if(!k) return null; try{ const ts=DRAW_TS, o=moonsLow(ts)[k-1], P=satXY(k,ts,o), r=S.cv&&S.cv.id==='jnCv'?S.rot||0:0;
  if(!r) return [P[0],P[1]]; const cr=Math.cos(r), sr=Math.sin(r); return [P[0]*cr+P[1]*sr,P[1]*cr-P[0]*sr]; }catch(_){ return null; } }
// (cx,cy,R) : globe en coordonnées du dessin ; tg = [u, v, étendue] en rayons (u vers la droite, v vers le haut) ou null ; zmin < 1 : dézoom permis (système de satellites)
function zmBegin(w,h,cx,cy,R,tg,zmax,fl,zmin){ ZM.geo={w,h,cx,cy,R,fl:fl||FLAT}; ZM.on=true; ZM.zmax=zmax||8; ZM.zmin=Math.min(1,zmin||1); ZM.tg=tg||null;
  if(tg) ZM.auto=Math.max(2,Math.min(ZM.zmax,(Math.min(w,h)/2)/(R*(tg[2]*1.25+0.18))));
  ZM.z=Math.max(ZM.zmin,Math.min(ZM.zmax,ZM.z));
  if(Math.abs(ZM.z-1)<0.001) ZM.z=1; if(ZM.z>1.001&&ZM.follow&&tg){ ZM.u=tg[0]; ZM.v=tg[1]; }   /* l’image reste où on l’a placée (1:1 : vue entière centrée) */
  if(ZM.lk){ const P=zmLkPos(); if(P){ if(!ZM.lkd) ZM.lkd=[P[0]-ZM.u,P[1]-ZM.v]; ZM.u=P[0]-ZM.lkd[0]; ZM.v=P[1]-ZM.lkd[1]; } }
  ZM.u=Math.max(-30,Math.min(30,ZM.u)); ZM.v=Math.max(-30,Math.min(30,ZM.v));   /* tout le système des satellites (Callisto ≈ 26 rayons) */
  if(ZM.z>1&&!TEX_HI_ST) texHiLoad();
  return {z:ZM.z,X:cx+ZM.u*R,Y:cy-ZM.v*R}; }
function zmApply(x,w,h,cx,cy,R,tg,zmax,fl,zmin){ const V=zmBegin(w,h,cx,cy,R,tg,zmax,fl,zmin); ZS=V.z; if(V.z!==1||Math.abs(V.X-cx)>0.01||Math.abs(V.Y-cy)>0.01){ x.translate(w/2,h/2); x.scale(V.z,V.z); x.translate(-V.X,-V.Y); } return V; }
function zmEnd(x,w,h){ x.setTransform(DPR(),0,0,DPR(),0,0); ZS=1; if(ZM._fsAuto){} else if(ZM.z>1) zmMini(x,w,h); else if(ZM.z<1){ x.textAlign='center'; label(x,'×'+nf(ZM.z,2),w-30,78,'#ffd27a','bold 12px system-ui'); x.textAlign='left'; } }
/* vignette : disque entier et zone affichée */
function zmMini(x,w,h){ const G=ZM.geo; if(!G) return; const S=54, ox=w-S-8, oy=h-S-8-(ZM.fbar&&ZM.fbar.style.display!=='none'?ZM.fbar.offsetHeight+6:0), k=(S/2-4)/1.25, c0=ox+S/2, c1=oy+S/2;
  x.save(); x.fillStyle='#03050c'; x.fillRect(ox,oy,S,S); x.strokeStyle='rgba(154,167,199,.45)'; x.lineWidth=1; x.strokeRect(ox+.5,oy+.5,S-1,S-1);
  x.beginPath(); x.rect(ox,oy,S,S); x.clip(); x.fillStyle=G.fl>1.01?'#c9b79a':'#c87a4a'; x.beginPath(); x.ellipse(c0,c1,k,k/G.fl,0,0,7); x.fill();
  const hw=G.w/2/(ZM.z*G.R)*k, hh=G.h/2/(ZM.z*G.R)*k; x.strokeStyle='#ffd27a'; x.lineWidth=1.5; x.strokeRect(c0+ZM.u*k-hw,c1-ZM.v*k-hh,2*hw,2*hh); x.restore();
  x.font='bold 12px system-ui'; x.textAlign='right'; label(x,'×'+nf(ZM.z,ZM.z<9.95?1:0),ox+S/2,oy-6,'#ffd27a','bold 12px system-ui'); x.textAlign='left'; }
function zmRedraw(S){ S=S||ZM; if(!S||S.raf) return; S.raf=requestAnimationFrame(()=>{ S.raf=0; try{ (S.redraw||drawDetail)(); }catch(_){} }); }
function zmZoom(f,px,py){ if(!ZM||!ZM.on||!ZM.geo) return; const G=ZM.geo, z0=ZM.z; let z1=Math.max(ZM.zmin,Math.min(ZM.zmax,z0*f)); if(Math.abs(z1-z0)<1e-4) return;
  if((z0-1)*(z1-1)<0||Math.abs(z1-1)<0.03) z1=1;   // passage par la vue normale
  if(!(ZM.follow&&ZM.tg&&z1>1)&&px!=null){ const R=G.R, mx=(px-G.w/2)/z0+G.cx+ZM.u*R, my=(py-G.h/2)/z0+G.cy-ZM.v*R, nx=mx-(px-G.w/2)/z1, ny=my-(py-G.h/2)/z1; ZM.u=(nx-G.cx)/R; ZM.v=-(ny-G.cy)/R; }
  ZM.z=z1; ZM.lkd=null; zmRedraw(); }
/* ---------- plein écran de chaque fenêtre de dessin (⤢) ---------- */
var FS={cv:null,ph:null,real:false,hist:false,ctx:null,raf:0,ov:''}, FS_IDS=['cv1','cv2','cv3','cv4','jnCv','jnCfg','jnEv','jnAlt','mnCv','mnTl','mnPh','mnAlt'], FS_HI=new Set(['cv1','cv3','jnCv','jnCfg','mnCv']);
for(const id of FS_IDS){ const c=document.getElementById(id); if(!c) continue; const w=document.createElement('div'); w.className='fsw'; c.parentNode.insertBefore(w,c); w.appendChild(c);
  const b=document.createElement('button'); b.type='button'; b.className='fsBtn'+(FS_HI.has(id)?' hi':''); b.textContent='⤢'; b.title=t('Plein écran'); b.setAttribute('aria-label',b.title); b.onclick=ev=>{ ev.stopPropagation(); FS.cv===c?fsClose():fsOpen(c); }; w.appendChild(b); }
const fsBox=document.createElement('div'); fsBox.id='fsBox'; fsBox.innerHTML='<div id="fsArea"></div><div id="fsBar"><button type="button" id="fsPlay">▶</button><button type="button" id="fsStop">■</button><select id="fsSpd" class="pevSpd"><option value="0.5">×½</option><option value="1">×1</option><option value="2">×2</option><option value="4">×4</option><option value="real">Vitesse réelle</option></select><button type="button" id="fsLive" class="liveBtn" style="display:none">●</button><input type="range" id="fsSl"><span id="fsTime"></span><div id="fsInfo" style="display:none"></div><button type="button" id="fsRg" style="display:none"></button><button type="button" id="fsRot" style="display:none">↻</button><button type="button" id="fsClose">✕</button></div>'; document.body.appendChild(fsBox);
/* plein écran de « … cette nuit » : deux petits graphiques en haut à gauche (hauteur + conditions, événements ou frise), bouton ▤ pour les masquer */
const fsMini=document.createElement('div'); fsMini.id='fsMini'; fsMini.innerHTML='<div class="fmBox"><div class="fmT" id="fmT1"></div><canvas id="fsAlt"></canvas><div class="fmI" id="fmInfo"></div></div><div class="fmBox"><div class="fmT" id="fmT2"></div><canvas id="fsEv"></canvas></div>';
const fsMiniBtn=document.createElement('button'); fsMiniBtn.type='button'; fsMiniBtn.id='fsMiniBtn'; fsMiniBtn.innerHTML='<span class="fmbL"></span><span class="fmbI">▤</span>';
document.getElementById('fsArea').appendChild(fsMini); document.getElementById('fsArea').appendChild(fsMiniBtn);
function fsMiniPref(){ let v=null; try{ v=localStorage.getItem('phemuFsMini'); }catch(_){} if(v!==null) return v==='1'; return !(document.body.classList.contains('mobile')&&innerHeight>innerWidth); }   /* smartphone en portrait : masqués par défaut */
function fsMiniOn(){ const c=FS.cv; return !!c&&(c.id==='jnCv'||c.id==='mnCv')&&fsMiniPref(); }
function fsMiniUpd(){ if(!fsMini._b){ fsMini._b=1; const plF=()=>FS.cv&&FS.cv.id==='mnCv'?'mars':(JN.pl||'jupiter');   /* gestes : comme les grands graphiques (Jupiter ou Mars selon la fenêtre affichée) */
    pevTScrub(document.getElementById('fsAlt'),{pl:plF}); pevTScrub(document.getElementById('fsEv'),{pl:plF,hit:ev=>plF()!=='mars'?fsEvMiniHit(ev):null}); }
  const c=FS.cv, ok=!!c&&(c.id==='jnCv'||c.id==='mnCv'), on=ok&&fsMiniPref(); fsMini.style.display=on?'flex':'none'; fsMiniBtn.style.display=ok?'block':'none';
  fsMiniBtn.classList.toggle('on',on); fsMiniBtn.title=t(on?'Masquer les graphiques':'Afficher les graphiques'); fsMiniBtn.setAttribute('aria-label',fsMiniBtn.title);
  const a=document.getElementById('fsArea'), por=a.clientHeight>a.clientWidth*1.1,   /* écran en hauteur (smartphone) : graphiques en haut sur toute la largeur, la planète dessous */
    W=por?a.clientWidth-24:Math.max(240,Math.min(a.clientWidth/3,a.clientWidth-90)), H=por?Math.max(110,Math.min(160,a.clientHeight*0.17)):a.clientHeight/3, lb=fsMiniBtn.firstChild;
  fsMini.style.top=por?'72px':'12px'; fsMiniBtn.style.top=por?'30px':'12px';
  /* le carré ▤ reste au même endroit : masqués, le bouton s’allonge vers la gauche avec « Afficher les graphiques » (libellé court, ou rien, si la place manque) */
  if(ok){ fsMiniBtn.classList.toggle('lab',!on); lb.textContent=on?'':t('Afficher les graphiques'); fsMiniBtn.style.left=(por?12:W+20)+'px'; fsMiniBtn.style.right='auto';
    if(!on&&!por){ const R=W+20+30; for(const tx of [t('Afficher les graphiques'),t('Graphiques'),'']){ lb.textContent=tx; fsMiniBtn.classList.toggle('lab',!!tx); if(R-fsMiniBtn.offsetWidth>=12) break; } fsMiniBtn.style.left=Math.max(12,R-fsMiniBtn.offsetWidth)+'px'; } }
  if(on){ fsMini.style.width=W+'px'; fsMini._H=H;
    const mars=c.id==='mnCv'; document.getElementById('fmT1').textContent=t(mars?'Hauteur de Mars · conditions':'Hauteur de Jupiter · conditions'); document.getElementById('fmT2').textContent=t(mars?'Formations et aurores':'Événements de la nuit'); }
  }
function fsInfoSet(c){ const v=c&&c._info, el=document.getElementById('fmInfo'); el.textContent=Array.isArray(v)?v.filter(Boolean).join('\n'):(v||''); }
/* plein écran de « … cette nuit » : la planète s’ouvre légèrement décalée vers la droite, pour que les petits graphiques ne la cachent pas */
/* plein écran avec les petits graphiques : la planète occupe au mieux la place restante (à droite des graphiques, ou dessous sur un écran en hauteur) */
function fsShift(){ const c=FS.cv; if(!c||!fsMiniOn()||(c.id!=='jnCv'&&c.id!=='mnCv')) return; const S=ZMS[c.id]; if(!S||!S.geo) return;
  const G=S.geo, ar=document.getElementById('fsArea').getBoundingClientRect(), cr=c.getBoundingClientRect(), mb=fsMini.getBoundingClientRect(), fb=S.fbar&&S.fbar.style.display!=='none'&&S.fbar.offsetHeight?S.fbar.getBoundingClientRect():null,
    por=ar.height>ar.width*1.1; let x0=0, x1=G.w, y0=0, y1=G.h;
  if(por) y0=mb.bottom-cr.top+10; else x0=mb.right-cr.left+14;
  if(fb&&por) y1=Math.min(y1,fb.top-cr.top-6);
  if(x1-x0<80||y1-y0<80) return;
  const sat=typeof SATURNE!=='undefined'&&SATURNE&&c.id==='jnCv';
  if(!por&&!sat&&!document.body.classList.contains('mobile')){   /* ordinateur, écran large : on garde la taille, la planète est seulement décalée à droite des graphiques */
    const W=x0+10, d=Math.max(0,W-(G.w/2-G.R*S.z)); if(d>0){ S.u=-d/(S.z*G.R); S.lkd=null; if(c.id==='mnCv'){ if(window.mnDraw) mnDraw(); } else zmRedraw(S); } return; }
  let Eh=1.1, Ev=1.1; if(c.id==='mnCv'){ Eh=Ev=1.3; }   /* Mars : anneaux nuages et aurores autour du disque */
  else if(typeof SATURNE!=='undefined'&&SATURNE&&c.id==='jnCv'){ try{ const G0=sjGeom(DRAW_TS||Date.now()), sb=Math.max(0.12,Math.abs(Math.sin(G0.B))); Eh=1.04; Ev=Math.max(sb*1.04,1.06/SK.ROUT); }catch(_){ Eh=1.04; Ev=0.5; } }
  let z=0.97*Math.min((x1-x0)/2/(Eh*G.R),(y1-y0)/2/(Ev*G.R)); z=Math.max(S.zmin||1,Math.min(S.zmax||8,z)); if(Math.abs(z-1)<0.01) z=1;
  S.z=z; S.u=(G.w/2-(x0+x1)/2)/(G.R*z); S.v=((y0+y1)/2-G.h/2)/(G.R*z); S.follow=false; S.lkd=null; S._fsAuto=1;
  if(c.id==='mnCv'){ if(window.mnDraw) mnDraw(); } else zmRedraw(S); }
addEventListener('resize',()=>{ clearTimeout(fsShift._r); fsShift._r=setTimeout(()=>{ const c=FS.cv, S=c&&ZMS[c.id]; if(S&&S._fsAuto){ fsMiniUpd(); fsShift(); } },300); });
fsMiniBtn.addEventListener('pointerdown',ev=>ev.stopPropagation());
fsMiniBtn.onclick=ev=>{ ev.stopPropagation(); const on=!fsMiniPref(); try{ localStorage.setItem('phemuFsMini',on?'1':'0'); }catch(_){} fsMiniUpd(); if(on) setTimeout(fsShift,60); else { const S=FS.cv&&ZMS[FS.cv.id]; if(S&&S._fsAuto){ S.z=1; S.u=0; S.v=0; S.follow=!!S.f0; S._fsAuto=0; if(FS.cv.id==='mnCv'){ if(window.mnDraw) mnDraw(); } else zmRedraw(S); } } fsRedraw(); };
fsMini.addEventListener('pointerdown',ev=>ev.stopPropagation()); fsMini.addEventListener('click',ev=>ev.stopPropagation()); fsMini.addEventListener('dblclick',ev=>ev.stopPropagation()); fsMini.addEventListener('wheel',ev=>ev.stopPropagation());
/* petite frise des événements de la nuit (Jupiter) : noms courts, barres, heures ; clic sur un événement = aller à son début */
function fsEvMini(cv,ts,rows,a,b,ow,H){ const {x,w,h}=fitCanvas(cv,H); x.fillStyle='rgba(3,5,12,0)'; x.clearRect(0,0,w,h);
  const n=Math.max(1,rows.length), rh=Math.max(9,Math.min(17,(h-18)/n)), fs=Math.max(9,Math.min(12,rh*0.78)); x.font=fs+'px system-ui';
  const pl=Math.min(w*0.34,Math.max(60,...rows.map(q=>x.measureText(jnEvName(q)).width))+8), pr=6, X=q=>pl+(Math.max(a,Math.min(b,q))-a)/(b-a)*(w-pl-pr);
  cv._geo={ta:a,tb:b,pl,pr,w}; cv._rows=rows.map((q,i)=>{ const [q1,q2]=isJ(q)?jnJEInt(q):[q.t1,q.t2]; return {q,y0:2+i*rh,y1:2+(i+1)*rh,x1:X(q1),x2:Math.max(X(q2),X(q1)+4),xm:q.k==='GTR'?X(q.tm):null}; });
  if(ow){ x.fillStyle='rgba(30,48,92,.45)'; x.fillRect(X(ow[0]),2,X(ow[1])-X(ow[0]),h-16); }
  x.textAlign='center'; x.font='9.5px system-ui'; const st=(b-a)>14*3600000?3:(b-a)>8*3600000?2:1;
  for(let q=Math.ceil(a/3600000)*3600000;q<=b;q+=3600000){ const xx=X(q), lab=Math.round(q/3600000)%st===0; x.strokeStyle='rgba(60,78,120,.55)'; x.beginPath(); x.moveTo(xx,2); x.lineTo(xx,h-14); x.stroke(); if(lab){ x.fillStyle='#9aa7c7'; x.fillText(fTime(q).replace(/:00$/,'h').replace(/h00$/,'h'),xx,h-3); } }
  const fit=(tx,mw)=>{ if(x.measureText(tx).width<=mw) return tx; while(tx.length>3&&x.measureText(tx+'…').width>mw) tx=tx.slice(0,-1); return tx+'…'; };
  if(!rows.length){ x.fillStyle='#9aa7c7'; x.textAlign='left'; x.font='11px system-ui'; x.fillText(t('aucun phénomène majeur'),6,14); }
  cv._rows.forEach(({q,y0,y1,x1,x2,xm})=>{ const y=(y0+y1)/2, c=jnEvCol(q), bh=Math.max(5,rh*0.62); x.textAlign='left'; x.font=fs+'px system-ui'; x.fillStyle=(ts>=q.t1&&ts<=q.t2)?'#ffffff':'#c9d2e8'; x.fillText(fit(jnEvName(q),pl-8),4,y+fs*0.36);
    if(q.k==='GTR'){ x.globalAlpha=.3; x.fillStyle=c; x.fillRect(x1,y-bh/2,x2-x1,bh); x.globalAlpha=1; x.fillStyle=c; x.fillRect(xm-1,y-bh/2-2,2.5,bh+4); }
    else if(q.k==='JE') jeBar(x,X,q,y,bh); else if(q.k==='JO') joBar(x,X,q,y,bh); else if(q.comb&&window.sjBar&&window.sjBar(x,X,q,y,bh)){}
    else { x.globalAlpha=.88; x.fillStyle=c; x.fillRect(x1,y-bh/2,x2-x1,bh); x.globalAlpha=1; } });
  const xn=X(ts); x.strokeStyle='#ffd27a'; x.lineWidth=2; x.beginPath(); x.moveTo(xn,1); x.lineTo(xn,h-13); x.stroke(); x.lineWidth=1; }
function fsEvMiniHit(ev){ const cv=ev.currentTarget, R=cv._rows; if(!R) return null; const r=cv.getBoundingClientRect(), X0=ev.clientX-r.left, Y0=ev.clientY-r.top, m=ev.pointerType==='mouse'?5:10;
  const o=R.find(o=>Y0>=o.y0&&Y0<o.y1); if(!o) return null; if(X0<cv._geo.pl||(X0>=o.x1-m&&X0<=o.x2+m)||(o.xm!=null&&Math.abs(X0-o.xm)<=m)) return ()=>fsEvMiniGo(o.q); return null; }
function fsEvMiniGo(q){ const s0=isJ(q)?jnJEInt(q)[0]:q.k==='GTR'?q.tm:(q.f1??q.t1); pevScrubSet(JN.pl||'jupiter',s0+60000); }   /* seulement l’heure : ni zoom ni changement de cadrage */
function fsCtx(c){ const id=c.id, p=id.startsWith('jn')?'jn':id.startsWith('mn')?'mn':''; return p?{play:p+'Play',stop:p+'Stop',sl:p+'Sl',time:p+'Time',spd:p+'Spd'}:{play:'playBtn',stop:'stopBtn',sl:'slider',time:'tlabel',spd:'speedSel'}; }
function fsRedraw(){ const c=FS.cv; if(!c) return; const a=document.getElementById('fsArea'); c._fsH=Math.max(120,a.clientHeight); fsMiniUpd(); try{ (c._redraw||drawDetail)(); }catch(_){} }
const pevL2=x=>x.replace(/\s+/g,' ').trim().replace(' · ','\n');   /* plein écran : date et heure, puis les mentions sur une 2e ligne */
function fsSync(){ if(!FS.cv) return; { const fr=document.getElementById('fsRg'), P=FS.ctx&&/^(jn|mn)/.test(FS.ctx.spd)?FS.ctx.spd.slice(0,2):null, pb=P&&document.getElementById(P+'Rg'); if(!pb){ if(fr.style.display!=='none') fr.style.display='none'; } else { if(fr.style.display==='none') fr.style.display=''; const k=pb.dataset.rg+'|'+P+'|'+LANG; if(fr._k!==k){ fr._k=k; fr.innerHTML=pevRgLab(P==='mn'?'mars':'jupiter',pb.dataset.rg,true); fr.title=pb.title; } } } { const mb=document.getElementById('fsMag'); if(mb){ const on=['mnCv','cv1'].includes(FS.cv.id); if((mb.style.display==='none')===on) mb.style.display=on?'':'none'; } } const C=FS.ctx, o=document.getElementById(C.sl), f=document.getElementById('fsSl'), tm=document.getElementById(C.time), pb=document.getElementById(C.play);
  if(o){ f.min=o.min; f.max=o.max; f.step=o.step||'any'; if(!f._drag) f.value=o.value; { const bd=o.style.getPropertyValue('--band'); if(bd&&f.style.getPropertyValue('--band')!==bd){ f.classList.add('pevBandSl'); f.style.setProperty('--band',bd); } } }
  { const os=document.getElementById(C.spd), fs=document.getElementById('fsSpd'); if(os&&document.activeElement!==fs&&fs.value!==os.value) fs.value=os.value; }
  { const ft=document.getElementById('fsTime'); { const fi=document.getElementById('fsInfo'), ti=C.time==='tlabel'&&document.getElementById('tinfo'), tx=ti?ti.textContent:''; if(fi.textContent!==tx) fi.textContent=tx; const dsp=tx?'':'none'; if(fi.style.display!==dsp) fi.style.display=dsp; }   /* animations de phénomènes : informations sur une ligne sous la barre */
  if(tm&&!tm.dataset.edit&&!ft.dataset.edit) { ft.textContent=C.time==='tlabel'?tm.textContent.replace(/\s+/g,' ').trim():pevL2(tm.textContent); if(tm._samp) pevTimeFit(ft,tm._samp._l2||(tm._samp._l2=tm._samp.map(pevL2)),'width'); else if(ft._fk){ ft._fk=''; ft.style.width=''; } } } { const fl=document.getElementById('fsLive'), P=FS.ctx&&/^(jn|mn)Spd$/.test(FS.ctx.spd)?FS.ctx.spd.slice(0,2):null, lb=P&&document.getElementById(P+'Live'); if(lb) fl.classList.toggle('on',lb.classList.contains('on')); } if(pb) document.getElementById('fsPlay').textContent=/⏸|❚/.test(pb.textContent)?'⏸':'▶';
  FS.raf=requestAnimationFrame(fsSync); }
function fsOpen(c){ if(FS.cv) fsClose(true); texHiLoad(); FS.cv=c; FS.ctx=fsCtx(c); if(ZMS[c.id]){ c.style.touchAction='none'; c.style.cursor='grab'; }
  pevRealLab(); { const fl=document.getElementById('fsLive'), P=/^(jn|mn)Spd$/.test(FS.ctx.spd)?FS.ctx.spd.slice(0,2):null; fl.style.display=P?'':'none'; fl.title=t('Aller à maintenant et suivre l’horloge'); fl.onclick=()=>{ const b=P&&document.getElementById(P+'Live'); if(b) b.click(); }; } const w=c.parentNode; FS.ph=document.createComment('fs'); w.parentNode.insertBefore(FS.ph,w); document.getElementById('fsArea').appendChild(w);
  w.querySelector('.fsBtn').textContent='✕'; w.querySelector('.fsBtn').title=t('Quitter le plein écran'); document.getElementById('fsClose').title=t('Quitter le plein écran'); { const fr=document.getElementById('fsRot'); FS.lock=false; fr.textContent='↻'; fr.title=t('Verrouiller l’orientation'); } document.getElementById('fsSpd').title=t('Vitesse de lecture'); fsBox.classList.add('on'); FS.ov=document.body.style.overflow; document.body.style.overflow='hidden';
  try{ history.pushState({pevFs:1},''); FS.hist=true; }catch(_){ FS.hist=false; }
  fsMiniUpd(); if(ZMS[c.id]&&(c.id==='mnCv'||c.id==='jnCv')) setTimeout(()=>{ const S=ZMS[c.id]; if(S&&S.z===1&&!S.u&&!S.v) fsShift(); },350);
  const el=fsBox, rq=el.requestFullscreen||el.webkitRequestFullscreen; FS.real=false;
  if(rq){ try{ const pr=rq.call(el,{navigationUI:'hide'}); FS.real=true; const lockL=()=>{ /* l’image suit l’orientation du téléphone ; ↻ la verrouille ou la libère à la demande */ try{ if(matchMedia('(pointer:coarse)').matches&&screen.orientation&&screen.orientation.lock) document.getElementById('fsRot').style.display=''; }catch(_){} };
    if(pr&&pr.then) pr.then(lockL).catch(()=>{ FS.real=false; }); else lockL(); }catch(_){ FS.real=false; } }
  requestAnimationFrame(()=>{ fsRedraw(); requestAnimationFrame(fsRedraw); }); cancelAnimationFrame(FS.raf); fsSync(); }
function fsClose(quiet){ const c=FS.cv; if(!c) return; FS.cv=null; { const S=ZMS[c.id]; if(S&&S._fsAuto){ S.z=1; S.u=0; S.v=0; S.follow=!!S.f0; S._fsAuto=0; } }   /* cadrage automatique du plein écran : on revient à la vue entière dans la page */ cancelAnimationFrame(FS.raf); c._fsH=0; const w=c.parentNode; if(FS.ph&&FS.ph.parentNode){ FS.ph.parentNode.insertBefore(w,FS.ph); FS.ph.remove(); } FS.ph=null;
  w.querySelector('.fsBtn').textContent='⤢'; w.querySelector('.fsBtn').title=t('Plein écran'); fsBox.classList.remove('on'); fsMiniUpd(); document.body.style.overflow=FS.ov; document.getElementById('fsRot').style.display='none';
  try{ if(screen.orientation&&screen.orientation.unlock) screen.orientation.unlock(); }catch(_){}
  try{ const fe=document.fullscreenElement||document.webkitFullscreenElement; if(fe){ (document.exitFullscreen||document.webkitExitFullscreen).call(document); } }catch(_){}
  if(FS.hist&&!quiet){ FS.hist=false; try{ if(history.state&&history.state.pevFs) history.back(); }catch(_){} } FS.hist=false;
  requestAnimationFrame(()=>{ try{ (c._redraw||drawDetail)(); }catch(_){} }); }
document.getElementById('fsClose').onclick=()=>fsClose();
document.getElementById('fsRg').onclick=ev=>{ ev.stopPropagation(); const P=FS.ctx&&FS.ctx.spd.slice(0,2), b=P&&document.getElementById(P+'Rg'); if(b) b.click(); };
{ const ft=document.getElementById('fsTime'); ft.classList.add('pevTL'); ft.addEventListener('click',()=>{ const o=FS.ctx&&PEV_TE[FS.ctx.time]; if(o){ ft.title=''; pevTimeEdit(ft,o); } }); }
document.getElementById('fsSpd').onchange=ev=>{ const os=FS.ctx&&document.getElementById(FS.ctx.spd); if(os){ os.value=ev.target.value; os.dispatchEvent(new Event('change',{bubbles:true})); } };
document.getElementById('fsPlay').onclick=()=>{ const b=FS.ctx&&document.getElementById(FS.ctx.play); if(b) b.click(); };
document.getElementById('fsStop').onclick=()=>{ const b=FS.ctx&&document.getElementById(FS.ctx.stop); if(b) b.click(); };
document.getElementById('fsSl').addEventListener('input',ev=>{ const o=FS.ctx&&document.getElementById(FS.ctx.sl); if(!o) return; o.value=ev.target.value; o.dispatchEvent(new Event('input',{bubbles:true})); });
document.getElementById('fsRot').onclick=()=>{ const b=document.getElementById('fsRot'); const upd=()=>{ b.textContent=FS.lock?'🔒':'↻'; b.title=t(FS.lock?'Libérer l’orientation':'Verrouiller l’orientation'); };
  try{ if(FS.lock){ screen.orientation.unlock(); FS.lock=false; upd(); } else { const L=(screen.orientation.type||'').startsWith('landscape')?'landscape':'portrait'; screen.orientation.lock(L).then(()=>{ FS.lock=true; upd(); }).catch(()=>{}); } }catch(_){} };
addEventListener('popstate',()=>{ if(FS.cv){ FS.hist=false; fsClose(true); } });
addEventListener('keydown',ev=>{ if(ev.key==='Escape'&&FS.cv&&!(ev.target&&ev.target.closest&&ev.target.closest('.pevDT'))){ ev.stopImmediatePropagation(); ev.preventDefault(); fsClose(); } },true);
for(const evn of ['fullscreenchange','webkitfullscreenchange']) document.addEventListener(evn,()=>{ const fe=document.fullscreenElement||document.webkitFullscreenElement; if(!fe&&FS.cv&&FS.real) fsClose(); });
addEventListener('resize',()=>{ if(FS.cv) requestAnimationFrame(fsRedraw); });
/* barre de zoom (une par fenêtre) et gestes : molette, pincement, glisser, double-clic */
function zmBar(S){ const B=document.createElement('div'); B.className='zbar';
  B.innerHTML='<button type="button" data-z="out">−</button><button type="button" data-z="in">+</button><button type="button" data-z="fit">1:1</button><button type="button" data-z="tg">🎯</button>';
  S.cv.parentNode.appendChild(B); S.bar=B;
  B.addEventListener('click',ev=>{ const b=ev.target.closest('button'); if(!b) return; ev.stopPropagation(); ZM=S; S.wa=true; const k=b.dataset.z;
    if(k==='out') zmZoom(1/1.6); else if(k==='in') zmZoom(1.6,S.geo?S.geo.w/2:null,S.geo?S.geo.h/2:null); else if(k==='fit'){ zmReset(); zmRedraw(); if((S.cv.id==='mnCv'||S.cv.id==='jnCv')&&FS.cv===S.cv) requestAnimationFrame(()=>fsShift()); }
    else if(k==='tg'){ /* « … cette nuit », ou un objet suivi : cadrer une seule fois ; animation d’un phénomène : cadrer et suivre */
      if(S.cv.id==='jnCv'||S.lk){ S.follow=false; S.z=S.tg?S.auto:Math.max(S.z,2); if(S.tg){ S.u=S.tg[0]; S.v=S.tg[1]; } S.lkd=null; }
      else { S.follow=true; S.z=S.tg?S.auto:Math.max(S.z,2); }
      zmRedraw(); } }); }
function zmFollowBar(S){ const B=document.createElement('div'); B.className='fbar'; const L=document.createElement('div'); L.className='fbLab';
  const nm=k=>k?NAMES[k]:t('Jupiter');
  B.innerHTML=`<span class="fbT">${t('Fixer :')}</span>`+[0,1,2,3,4].map(k=>`<button type="button" data-k="${k}">${nm(k)}</button>`).join('');
  S.cv.parentNode.appendChild(B); S.cv.parentNode.appendChild(L); S.fbar=B; S.fblab=L;
  B.title=t('L’objet choisi reste immobile dans l’animation ; déplacement et zoom restent possibles');
  B.addEventListener('pointerdown',ev=>ev.stopPropagation()); B.addEventListener('click',ev=>{ const b=ev.target.closest('button'); ev.stopPropagation(); if(!b) return; zmFollow(S,+b.dataset.k); }); }
function zmFollow(S,k){ S.lk=k|0; S.lkd=null; if(S.lk) S.follow=false; zmFbUpd(S); zmRedraw(S); }
function zmFbUpd(S){ if(!S||!S.fbar) return; const show=S.on&&!MARS; S.fbar.style.display=show?'flex':'none'; S.fblab.style.display=show&&S.lk?'':'none';
  S.fbar.querySelectorAll('button').forEach(b=>{ const k=+b.dataset.k; b.classList.toggle('on',k===S.lk); b.style.setProperty('--fc',['#e9d7b0','#f4d35e','#9fd3ff','#c9b8ff','#a8e6a1'][k]); });
  if(S.lk){ S.fblab.textContent=t('Fixé : {0}',NAMES[S.lk]); S.fblab.style.color=['','#f4d35e','#9fd3ff','#c9b8ff','#a8e6a1'][S.lk]; } }
function zbarUpd(){ const S=ZM; if(!S||!S.bar) return; const B=S.bar, C=S.cv; B.style.display=S.on?'flex':'none'; if(!S.on){ C.style.touchAction=''; C.style.cursor=''; C.title=''; return; }
  B.style.top='26px'; zmFbUpd(S);
  const T={out:t('Zoom arrière'),in:t('Zoom avant'),fit:t('Vue entière'),tg:t(S.cv.id==='jnCv'||S.lk?'Cadrer ce qui se passe à cette heure':'Cadrer et suivre l’événement')}; B.querySelectorAll('button').forEach(b=>{ b.title=T[b.dataset.z]; b.setAttribute('aria-label',T[b.dataset.z]); });
  B.querySelector('[data-z=tg]').classList.toggle('on',S.follow&&S.z>1&&!!S.tg); B.querySelector('[data-z=tg]').style.display=S.tg&&!MARS?'':'none';   /* Mars : le globe est toujours centré, ce bouton n’apporte rien */
  B.querySelector('[data-z=out]').disabled=S.z<=S.zmin+1e-3; B.querySelector('[data-z=in]').disabled=S.z>=S.zmax-1e-3;
  C.style.touchAction=(S.z!==1||FS.cv===C)?'none':'pan-y'; C.style.cursor=(S.z!==1||FS.cv===C)?'grab':'pointer'; C.title=t('Clic : lecture / pause · double-clic : plein écran · molette ou pincement : zoom · glisser : déplacer'); }
for(const C of [cv1,document.getElementById('jnCv'),document.getElementById('mnCv')]){ if(!C) continue; const rd=C===cv1?null:()=>{ if(C._redraw) C._redraw(); };
  const S=zmNew(C,rd); zmBar(S); if(C!==document.getElementById('mnCv')) zmFollowBar(S); if(C===cv1) ZM=S;
  /* dans la page (« … cette nuit »), la molette ne zoome qu’après un clic dans la fenêtre : le défilement de la page reste libre */
  const loc=ev=>{ const r=C.getBoundingClientRect(); return [ev.clientX-r.left,ev.clientY-r.top]; }, PT=new Map(), act=ev=>S.on&&(C===cv1||FS.cv===C||S.wa||S.z!==1||(ev&&ev.ctrlKey)); let pz=null;
  C.addEventListener('wheel',ev=>{ if(!act(ev)) return; ev.preventDefault(); ZM=S; const [px,py]=loc(ev); zmZoom(Math.exp(-ev.deltaY*(ev.deltaMode===1?0.05:0.0016)),px,py); },{passive:false});
  C.addEventListener('pointerdown',ev=>{ if(!S.on) return; S.wa=true; ZM=S; PT.set(ev.pointerId,loc(ev)); if(PT.size===2){ const [a,b]=[...PT.values()]; pz={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,z:S.z}; } try{ C.setPointerCapture(ev.pointerId); }catch(_){} });
  C.addEventListener('pointermove',ev=>{ if(!PT.has(ev.pointerId)||!S.on) return; ZM=S; const p=loc(ev), q=PT.get(ev.pointerId); PT.set(ev.pointerId,p);
    if(PT.size>=2&&pz){ const [a,b]=[...PT.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]); zmZoom(pz.z*d/pz.d/S.z,(a[0]+b[0])/2,(a[1]+b[1])/2); return; }
    if(S.geo&&(S.z!==1||FS.cv===C||S.u||S.v||S.lk)){ const dx=p[0]-q[0], dy=p[1]-q[1]; if(Math.abs(dx)+Math.abs(dy)<0.5) return; S.follow=false; S.lkd=null; S._fsAuto=0; S.u-=dx/(S.z*S.geo.R); S.v+=dy/(S.z*S.geo.R); C.style.cursor='grabbing'; zmRedraw(S); } });
  const up=ev=>{ PT.delete(ev.pointerId); if(PT.size<2) pz=null; if(S.on) C.style.cursor=(S.z!==1||FS.cv===C)?'grab':'pointer'; };
  C.addEventListener('pointerup',up); C.addEventListener('pointercancel',up); C.addEventListener('pointerleave',()=>{ if(C!==cv1&&FS.cv!==C&&S.z===1) S.wa=false; });
  }
/* ---------- rythme des animations : au plus 60 images/s (30 si la batterie est faible et ne charge pas), avancement selon le temps réellement écoulé ---------- */
let PEV_MINDT=15.5;
try{ if(navigator.getBattery) navigator.getBattery().then(b=>{ const u=()=>{ PEV_MINDT=(!b.charging&&b.level<=0.2)?32:15.5; }; u(); b.addEventListener('levelchange',u); b.addEventListener('chargingchange',u); }).catch(()=>{}); }catch(_){}
/* « Vitesse réelle » : une seconde d’animation pour une seconde réelle, depuis n’importe quel moment (≠ « ● Maintenant », qui suit l’horloge) */
function pevRealLab(){ document.querySelectorAll('select option[value=real]').forEach(o=>{ o.textContent=t('Vitesse réelle'); o.title=t('1 seconde d’animation = 1 seconde réelle'); }); }
function pevSpdStored(){ let v='1'; try{ v=localStorage.getItem('pevNightSpeed')||'1'; }catch(_){} return v==='real'||parseFloat(v)>0?v:'1'; }
function pevSpeed(id,rt){ const el=document.getElementById(id); if(el){ pevRealLab(); el.value=pevSpdStored(); el.title=t('Vitesse de lecture'); el._rt=rt||null;
  el.onchange=()=>{ try{ localStorage.setItem('pevNightSpeed',el.value); }catch(_){} document.querySelectorAll('select.pevSpd').forEach(o=>{ if(o!==el&&o.id!=='fsSpd') o.value=el.value; }); if(el._rt&&el._rt.on){ el._rt.stop(); el._rt.play(); } }; } }
/* ---------- plage de lecture : période d’observation ou 24 h (de midi à midi), bande de couleur sous la barre de temps ---------- */
function pevRgGet(pl){ try{ return sessionStorage.getItem('pevRg_'+pl)==='24'?'24':'obs'; }catch(_){ return 'obs'; } }
function pevRgSave(pl,r){ try{ sessionStorage.setItem('pevRg_'+pl,r); }catch(_){} }
/* comme « ◐ Schéma » et la carte magnétique de Mars : le bouton annonce la plage qu’on obtiendra ; largeur fixe (les deux libellés sont réservés) */
function pevRgLab(pl,r,short){ const o=short?t('Observable'):(pl==='mars'?t('Mars observable'):t('Jupiter observable')); return r==='24'?tglHTML(o,'24 h'):tglHTML('24 h',o); }
function pevRgBtn(id,r){ const b=document.getElementById(id); if(!b) return; const pl=id.startsWith('mn')?'mars':(typeof JN!=='undefined'&&JN.pl)||'jupiter', sh=document.body.classList.contains('mobile'), k=r+'|'+sh+'|'+LANG; b.dataset.rg=r; if(b._k!==k){ b._k=k; b.innerHTML=pevRgLab(pl,r,sh); } b.title=r==='24'?t('Plage de lecture : 24 heures, de midi à midi (la lecture continue sur la nuit suivante) — cliquer pour revenir à la période d’observation'):t('Plage de lecture : période d’observation — cliquer pour lire les 24 heures, de midi à midi'); }
function pevBand(sl,w){ const k=w[0]+'|'+w[1]+'|'+SITE.lat+'|'+SITE.lon+'|'+sunLim()+'|'+JMIN; if(sl._bk===k) return; sl._bk=k; const n=Math.min(288,Math.max(24,Math.round((w[1]-w[0])/300000))), col=['#2b3352','#5b6a92','#ffd27a'], st=[]; let prev=-1, a=0;
  for(let i=0;i<=n;i++){ const q=w[0]+(w[1]-w[0])*i/n; let c=0; try{ const v=altOf(q); c=v.j<0?0:(v.s<sunLim()&&v.j>JMIN?2:1); }catch(_){} if(c!==prev){ const x=Math.max(0,(i-0.5)/n*100); if(prev>=0) st.push(`${col[prev]} ${a.toFixed(2)}% ${x.toFixed(2)}%`); prev=c; a=x; } }
  st.push(`${col[prev]} ${a.toFixed(2)}% 100%`); sl.classList.add('pevBandSl'); sl.style.setProperty('--band',`linear-gradient(90deg,${st.join(',')})`); sl.title=t('Barre de temps : jaune, planète observable ; gris, levée mais trop basse ou de jour ; sombre, sous l’horizon'); }
function pevNightFlash(P){ for(const id of [P+'Date',P+'Time','fsTime']){ const e=document.getElementById(id); if(!e) continue; e.classList.remove('pevNF'); void e.offsetWidth; e.classList.add('pevNF'); setTimeout(()=>e.classList.remove('pevNF'),1600); } }
/* ---------- date et heure exactes : clic sur l’heure à droite de la barre de temps (aussi en plein écran) ---------- */
const PEV_TE={};
function pevGoTs(o,ts){ o.stopPlay(); let A=o.getA(); const B=nightStartOf(ts); if(B!==A){ o.set(B); A=o.getA(); } let w=o.getW(); if(ts<w[0]||ts>w[1]){ o.wide(); w=o.getW(); }   /* heure hors de la plage d’observation : plage 24 h */
  o.sl.value=Math.max(0,Math.min(1000,(ts-w[0])/(w[1]-w[0])*1000)); o.draw(); try{ o.url(ts); }catch(_){} }
function pevTimeEdit(lab,o){ if(!lab||lab.dataset.edit) return;
  /* éditeur en six cases (jour, mois, année, heure, minute, seconde) : ▲ ▼ et ↑ ↓ appliquent tout de suite ; les chiffres tapés attendent Entrée */
  const {d}=loc(o.ts()); let F={a:d.getUTCFullYear(),m:d.getUTCMonth()+1,j:d.getUTCDate(),h:d.getUTCHours(),mi:d.getUTCMinutes(),s:d.getUTCSeconds()};
  const ORD=((LANG==='ja'||LANG==='zh')?['a','m','j','h','mi','s']:['j','m','a','h','mi','s']).filter(k=>!o.fields||o.fields.includes(k)), NM={j:'jour',m:'mois',a:'année',h:'heure',mi:'minute',s:'seconde'}, W={a:4};
  const ed=document.createElement('span'); ed.className='pevDT'; ed.title=t('Date et heure exactes (à la seconde)');
  let h=''; ORD.forEach((k,i)=>{ if(i) h+=k==='h'?'<span class="pevDS"> </span>':`<span class="pevDS">${['j','m','a'].includes(k)?((LANG==='ja'||LANG==='zh')?'-':'/'):':'}</span>`;
    h+=`<span class="pevDC"><button type="button" tabindex="-1" data-k="${k}" data-d="1" aria-label="${t(NM[k])} +1">▲</button><span class="pevDV" tabindex="0" data-v="${k}" role="spinbutton" aria-label="${t(NM[k])}"></span><button type="button" tabindex="-1" data-k="${k}" data-d="-1" aria-label="${t(NM[k])} −1">▼</button></span>`; });
  h+=`<button type="button" class="pevDOk" tabindex="-1" title="${t('Valider (Entrée)')}">✓</button>`; ed.innerHTML=h;
  let buf={}, done=false, raf=0;
  const P=(k,v)=>String(v).padStart(W[k]||2,'0'), show=()=>{ for(const el of ed.querySelectorAll('.pevDV')){ const k=el.dataset.v; el.textContent=buf[k]!=null?buf[k].padEnd(W[k]||2,'·'):P(k,F[k]); el.classList.toggle('pevDT2',buf[k]!=null); } };
  const toTs=G=>{ const u=Date.UTC(G.a,G.m-1,G.j,G.h,G.mi,G.s); let q=u-tzOff(u)*3600000; return u-tzOff(q)*3600000; };
  const typed=()=>{ const G=Object.assign({},F); for(const k in buf){ const v=parseInt(buf[k],10); if(!isNaN(v)) G[k]=v; } buf={};
    const dm=new Date(Date.UTC(G.a,G.m,0)).getUTCDate(); if(G.a<2016||G.a>2035||G.m<1||G.m>12||G.j<1||G.j>dm||G.h>23||G.mi>59||G.s>59) return false; F=G; return true; };
  const GO=q=>{ if(o.go) o.go(q); else pevGoTs(o,q); }, sync=()=>{ if(!o.go) return; const {d:x}=loc(o.ts()); F={a:x.getUTCFullYear(),m:x.getUTCMonth()+1,j:x.getUTCDate(),h:x.getUTCHours(),mi:x.getUTCMinutes(),s:x.getUTCSeconds()}; };   /* animation d’un phénomène : heure ramenée dans l’intervalle */
  const apply=()=>{ cancelAnimationFrame(raf); raf=requestAnimationFrame(()=>{ raf=0; GO(toTs(F)); sync(); show(); }); };   /* au plus un calcul d’image par trame, même flèche maintenue */
  const step=(k,dd)=>{ if(Object.keys(buf).length) typed(); const G=Object.assign({},F);
    if(k==='a'||k==='m'){ let y=G.a, mo=G.m+(k==='m'?dd:0); y+=(k==='a'?dd:0)+Math.floor((mo-1)/12); mo=((mo-1)%12+12)%12+1; G.a=y; G.m=mo; G.j=Math.min(G.j,new Date(Date.UTC(y,mo,0)).getUTCDate()); }
    else { const u=Date.UTC(G.a,G.m-1,G.j,G.h,G.mi,G.s)+dd*{j:86400000,h:3600000,mi:60000,s:1000}[k], x=new Date(u); Object.assign(G,{a:x.getUTCFullYear(),m:x.getUTCMonth()+1,j:x.getUTCDate(),h:x.getUTCHours(),mi:x.getUTCMinutes(),s:x.getUTCSeconds()}); }
    if(G.a<2016||G.a>2035) return; F=G; show(); apply(); };
  const fin=ok=>{ if(done) return; done=true; cancelAnimationFrame(raf); clearTimeout(rep); clearInterval(rep2); const go=ok&&Object.keys(buf).length&&typed(); delete lab.dataset.edit; ed.remove(); if(go) GO(toTs(F)); else o.draw(); };
  lab.dataset.edit='1'; lab.textContent=''; lab.appendChild(ed); show();
  const cells=()=>[...ed.querySelectorAll('.pevDV')], fc=k=>ed.querySelector(`.pevDV[data-v="${k}"]`);
  fc('h').focus();
  ed.addEventListener('keydown',ev=>{ ev.stopPropagation(); const c=ev.target.closest('.pevDV'), k=c&&c.dataset.v, L=cells(), i=c?L.indexOf(c):-1;
    if(ev.key==='Enter'){ ev.preventDefault(); fin(true); }
    else if(ev.key==='Escape'){ ev.preventDefault(); buf={}; fin(false); }
    else if(!k) return;
    else if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){ ev.preventDefault(); step(k,ev.key==='ArrowUp'?1:-1); }
    else if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ ev.preventDefault(); const n=L[i+(ev.key==='ArrowRight'?1:-1)]; if(n) n.focus(); }
    else if(/^\d$/.test(ev.key)){ ev.preventDefault(); const b=(buf[k]||'')+ev.key; buf[k]=b; show(); if(b.length>=(W[k]||2)&&L[i+1]) L[i+1].focus(); }
    else if(ev.key==='Backspace'){ ev.preventDefault(); if(buf[k]) buf[k]=buf[k].slice(0,-1); if(!buf[k]) delete buf[k]; show(); } });
  /* flèche maintenue : répétition après 0,4 s */
  let rep=0, rep2=0; const stopRep=()=>{ clearTimeout(rep); clearInterval(rep2); rep=rep2=0; };
  ed.addEventListener('pointerdown',ev=>{ ev.stopPropagation(); const b=ev.target.closest('button[data-k]'); if(b){ ev.preventDefault(); const k=b.dataset.k, dd=+b.dataset.d; step(k,dd); fc(k).focus(); stopRep(); rep=setTimeout(()=>{ rep2=setInterval(()=>step(k,dd),110); },400); }
    else if(ev.target.closest('.pevDOk')){ ev.preventDefault(); fin(true); } });
  for(const e of ['pointerup','pointercancel','pointerleave']) ed.addEventListener(e,stopRep);
  ['click','dblclick'].forEach(e=>ed.addEventListener(e,ev=>ev.stopPropagation())); ed.addEventListener('contextmenu',ev=>ev.preventDefault());   /* appui long au doigt : pas de menu, la flèche défile */
  ed.addEventListener('focusout',ev=>{ if(!ed.contains(ev.relatedTarget)) setTimeout(()=>{ if(!ed.contains(document.activeElement)) fin(true); },0); }); }
function pevTimeLab(id,o){ PEV_TE[id]=o; const lab=document.getElementById(id); if(!lab) return; lab.classList.add('pevTL'); lab.title=t('Cliquer pour choisir la date et l’heure exactes (à la seconde)'); lab.addEventListener('click',()=>pevTimeEdit(lab,o)); }
/* ---------- temps réel : l’animation suit l’horloge, à toute heure (la fenêtre s’étend à l’heure actuelle) ; démarre seule si la planète est levée à l’ouverture ou se lève pendant la visite ---------- */
function pevRt(o){ const R={on:false,touched:false,iv:0};
  const sync=()=>{ const now=Date.now(); let A=o.getA(); if(A==null||now<A||now>=A+DAY){ o.set(nightStartOf(now)); A=o.getA(); } let w=o.getW(); if(now<w[0]||now>w[1]){ o.wide(); w=o.getW(); }
    o.sl.value=Math.max(0,Math.min(1000,(now-w[0])/(w[1]-w[0])*1000)); o.draw(); };
  R.start=user=>{ if(user) R.touched=true; o.stopPlay(true); R.on=true; { const lv=document.getElementById(o.P+'Live'); if(lv) lv.classList.add('on'); const sp=document.getElementById(o.spd); if(sp) sp.value='real'; } const b=document.getElementById(o.play); b.textContent='⏸'; b.title=t('Pause'); wlSet(o.P,true); try{ pevSetUrl(o.pl,null); }catch(_){} sync(); clearInterval(R.iv); R.iv=setInterval(()=>{ if(R.on&&!document.hidden) sync(); },3000); };
  R.stop=()=>{ if(!R.on) return; R.on=false; clearInterval(R.iv); R.iv=0; { const lv=document.getElementById(o.P+'Live'); if(lv) lv.classList.remove('on'); const sp=document.getElementById(o.spd); if(sp&&sp.value==='real') sp.value=pevSpdStored(); } const b=document.getElementById(o.play); b.textContent='▶'; b.title=t('Lecture'); wlSet(o.P,false); try{ o.draw(); }catch(_){} };
  R.play=()=>{ const b=document.getElementById(o.play); if(b&&!pevPlaying({play:o.play})) b.click(); };
  R.up=()=>{ try{ return altOf(Date.now()).j>0; }catch(_){ return false; } };
  R.badge=ts=>{ let h=''; if(R.on) h+=' · ● '+t('temps réel'); try{ const v=altOf(ts); if(v.j<0) h+=' · '+o.below; else if(v.s>-0.8) h+=' · '+t('Soleil levé ({0}°)',nf(v.s,0)); }catch(_){} return h; };
  /* largeur réservée : la plus longue date possible (tous les mois, tous les jours de la semaine) — elle ne change plus au passage de minuit */
  R.samples=()=>{ if(R._smp&&R._smpL===LANG+TMODE) return R._smp; const L=[]; for(let m=0;m<12;m++) for(let d=0;d<7;d++){ const q=Date.UTC(2026,m,20+d,22,59,59), b=`${fDate(q)} ${fTUp(q,true)} · ● ${t('temps réel')} · `; L.push(b+t('Soleil levé ({0}°)',nf(-12,0)),b+o.below); } R._smpL=LANG+TMODE; return (R._smp=L); };
  R.auto=()=>{ if(!PEV_T&&R.up()) R.start(false); setInterval(()=>{ if(!R.on&&!R.touched&&!PEV_T&&!pevPlaying({play:o.play})&&!document.hidden&&R.up()) R.start(false); },60000); };
  return R; }
/* largeur réservée à l’heure affichée à côté de la barre de temps : la barre garde sa longueur quand une mention apparaît ou disparaît (temps réel, Soleil levé, sous l’horizon) */
let PEV_MS=null;
function pevTimeFit(lab,samp,prop){ if(!lab||!samp||lab.dataset.edit) return; const cs=getComputedStyle(lab), k=(samp._key||(samp._key=samp.join('|').replace(/\d/g,'0')))+'|'+cs.font+'|'+innerWidth; if(lab._fk===k) return; lab._fk=k;
  if(!PEV_MS){ PEV_MS=document.createElement('span'); PEV_MS.style.cssText='position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap'; document.body.appendChild(PEV_MS); }
  PEV_MS.style.font=cs.font; PEV_MS.style.fontVariantNumeric=cs.fontVariantNumeric; PEV_MS.style.letterSpacing=cs.letterSpacing; let w=0; for(const x of samp.flatMap(y=>y.split('\n'))){ PEV_MS.textContent=x; w=Math.max(w,PEV_MS.getBoundingClientRect().width); }
  lab.style[prop||'minWidth']=`min(${Math.ceil(w)+2}px,100%)`; lab._samp=samp; }
function pevSpdVal(id,sim){ const el=document.getElementById(id); if(!el) return 1; return el.value==='real'?(sim?1/sim:1):parseFloat(el.value)||1; }
/* ---------- commandes façon lecteur vidéo : clic = lecture / pause, double-clic = plein écran, barre de temps qui met en pause, clavier ---------- */
function pevCtl(c){ const id=(c&&c.id)||'', p=id.startsWith('jn')?'jn':id.startsWith('mn')?'mn':''; return p?{play:p+'Play',stop:p+'Stop',sl:p+'Sl',cv:p+'Cv'}:{play:'playBtn',stop:'stopBtn',sl:'slider',cv:'cv1'}; }
function pevPlaying(C){ const b=document.getElementById(C.play); return !!b&&/⏸|❚/.test(b.textContent); }
function pevToggle(C,wrap){ const b=document.getElementById(C.play); if(!b) return; b.click(); if(wrap){ let f=wrap.querySelector('.pevFlash'); if(!f){ f=document.createElement('div'); f.className='pevFlash'; wrap.appendChild(f); }
  f.textContent=pevPlaying(C)?'▶':'❚❚'; f.classList.add('on'); requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.remove('on'))); } }
for(const id of ['cv1','cv3','cv4','jnCv','jnCfg','jnEv','jnAlt','mnCv','mnPh','mnTl','mnAlt']){ const c=document.getElementById(id); if(!c) continue; let d=null, tm=0; const fsOnly=id==='jnEv'; /* « Événements de la nuit » : hors plein écran, un clic ouvre la fiche */
  if(!ZMS[id]&&!fsOnly){ c.style.cursor='pointer'; c.title=t('Clic : lecture / pause · double-clic : plein écran'); }
  c.addEventListener('pointerdown',ev=>{ d={x:ev.clientX,y:ev.clientY,t:performance.now(),n:ev.isPrimary?1:2}; });
  c.addEventListener('pointerup',ev=>{ if(!d) return; const moved=Math.hypot(ev.clientX-d.x,ev.clientY-d.y), dur=performance.now()-d.t, multi=d.n>1; d=null;
    if(moved>6||dur>450||multi||ev.button>0) return; if(id==='cv1'&&!(cur&&dl.style.display==='block')) return; if(fsOnly&&FS.cv!==c) return;
    if(tm){ clearTimeout(tm); tm=0; FS.cv===c?fsClose():fsOpen(c); return; }   // double clic / double toucher : plein écran
    tm=setTimeout(()=>{ tm=0; pevToggle(pevCtl(c),c.parentNode); },260); });
  c.addEventListener('dblclick',ev=>ev.preventDefault()); }
/* barre de temps : saisir le curseur met la lecture en pause ; on la relance par un clic sur l’image ou sur ▶ */
function pevScrub(sl,C){ if(!sl) return; const down=()=>{ sl._drag=true; if(pevPlaying(C)) document.getElementById(C.play).click(); }, up=()=>{ sl._drag=false; };
  sl.addEventListener('pointerdown',down); sl.addEventListener('touchstart',down,{passive:true}); for(const e of ['change','pointerup','pointercancel','touchend','touchcancel','blur']) sl.addEventListener(e,up); }
pevScrub(sl,pevCtl(cv1));
/* animations des phénomènes : heure, minutes et secondes avec ▲ ▼, limitées à l’intervalle de l’animation (le jour suit si le phénomène passe minuit) */
pevTimeLab('tlabel',{ts:()=>sliderTime(),stopPlay:()=>stopPlay(),draw:()=>drawDetail(),fields:['h','mi','s'],
  go:q=>{ const lo=+sl.min, hi=+sl.max, base=sliderTime()-(+sl.value)*60000; let v=(q-base)/60000; for(const d of [0,-1440,1440]){ if(v+d>=lo&&v+d<=hi){ v+=d; break; } } stopPlay(); sl.value=Math.max(lo,Math.min(hi,v)); drawDetail(); }}); pevScrub(document.getElementById('jnSl'),pevCtl({id:'jn'})); pevScrub(document.getElementById('mnSl'),pevCtl({id:'mn'}));
pevScrub(document.getElementById('fsSl'),{get play(){ return FS.ctx?FS.ctx.play:'playBtn'; }});
function pevVis(c){ const r=c.getBoundingClientRect(); return r.height>0&&r.bottom>60&&r.top<innerHeight-60; }
/* clavier : espace = lecture / pause, ← → = reculer / avancer, F = plein écran */
addEventListener('keydown',ev=>{ const tg=ev.target, tn=tg&&tg.tagName; if(ev.ctrlKey||ev.metaKey||ev.altKey||tn==='INPUT'&&tg.type!=='range'||tn==='TEXTAREA'||tn==='SELECT'||tg&&tg.isContentEditable) return;
  const det=cur&&dl.style.display==='block', base=FS.cv||(det?cv1:document.getElementById(typeof MARS!=='undefined'&&MARS?'mnCv':'jnCv')); if(!base) return;
  const C=pevCtl(base), s=document.getElementById(C.sl);
  if(ev.key===' '||ev.code==='Space'){ if(tn==='BUTTON'||(!det&&!FS.cv&&!pevVis(base))) return; ev.preventDefault(); pevToggle(C,base.parentNode); }
  else if((ev.key==='ArrowLeft'||ev.key==='ArrowRight')&&tn!=='INPUT'&&s&&(det||FS.cv)){ ev.preventDefault(); const st=(+s.max-(+s.min))/100*(ev.shiftKey?5:1); s.value=Math.max(+s.min,Math.min(+s.max,+s.value+(ev.key==='ArrowRight'?st:-st))); s.dispatchEvent(new Event('input',{bubbles:true})); s.dispatchEvent(new Event('change',{bubbles:true})); }
  else if((ev.key==='f'||ev.key==='F')&&(det||FS.cv||pevVis(base))){ ev.preventDefault(); FS.cv?fsClose():fsOpen(det?cv1:base); } });
/* cible du suivi automatique pour un phénomène de Jupiter : [u, v, étendue] en rayons de Jupiter */
function jTarget(e,ts){ try{ const P=[], add=p=>{ if(p&&isFinite(p[0])&&isFinite(p[1])) P.push([p[0],p[1]]); };
  if(WIDE||e.k==='NIGHT'){ const ML=moonsLow(ts);
    /* priorité : phénomène mutuel en cours, puis éclipse / occultation par Jupiter (± 15 min autour de l'entrée ou de la sortie), puis transits et ombres */
    const mu=mutAll().find(m=>(m.k==='OC'||m.k==='EC')&&m.t1-120000<=ts&&ts<=m.t2+120000);
    if(mu){ for(const k of (mu.k==='EC'?[mu.b]:[mu.a,mu.b])) add([ML[k-1].x,ML[k-1].y]); }
    else { const JL=D.je.concat((typeof GEN!=='undefined'&&GEN&&GEN.je)||[]), W=15*60000;
      const je=JL.find(r=>{ const t0=r[1]??r[2]; if(t0==null||Math.abs(t0-ts)>12*3600000) return false; const [p,q]=jeInt(r); return (ts>=p-W&&ts<=p+W)||(ts>=q-W&&ts<=q+W); });
      if(je){ const o=ML[je[0]-1]; add([o.x,o.y]); }
      else TRL.filter(o=>o.t1<=ts&&ts<=o.t2).forEach(o=>add(o.sh?trPos(o,ts):satXY(o.s,ts,ML[o.s-1]))); } }
  else if(e.k==='TR'){ add(trPos(e,ts)); }
  else if(isJ(e)){ const o=moonsLow(ts)[e.s-1]; add([o.x,o.y]); }
  else if(e.k==='DT'){ const S=interpScene(e,ts); for(const s of sats(e)){ const o=S[s-1]; if(!o) continue; if(!o.h) add([o.x,o.y]); if(o.sh) add(o.sh); } }
  else if(e.k==='GTR'){ const f=e.f, L=f?spotLon(f,ts):grsL(ts), la=f&&SPOTS[f]?+SPOTS[f].lat:GRS_LAT, r=Math.PI/180, dl=wrap180(cmII(ts)-L); if(Math.abs(dl)<88){ const b=Math.atan(Math.tan(la*r)/FLAT); add([Math.cos(b)*Math.sin(dl*r),Math.sin(b)/FLAT]); } }
  if(!P.length) return null; const mx=P.reduce((a,p)=>a+p[0],0)/P.length, my=P.reduce((a,p)=>a+p[1],0)/P.length;
  return [mx,my,Math.max(0.12,...P.map(p=>Math.max(Math.abs(p[0]-mx),Math.abs(p[1]-my))))]; }catch(_){ return null; } }
/* latitude des cartes : planétographique (convention des cartes de Jupiter) ; le globe dessiné est un ellipsoïde dont y = sin(latitude paramétrique β) : tan φg = fl · tan β */
function sphereGeo(N,Ny,fl){ fl=fl||1; const key=N+'x'+Ny+'x'+fl; let G=geoCache.get(key); if(G) return G;
  const n=N*Ny, dlA=new Float32Array(n), vA=new Float32Array(n), shA=new Float32Array(n), inA=new Uint8Array(n), xA=new Float32Array(n), yA=new Float32Array(n), zA=new Float32Array(n);
  for(let j=0;j<Ny;j++){ const y=1-(j+0.5)/Ny*2; for(let i=0;i<N;i++){ const x=(i+0.5)/N*2-1, q=1-x*x-y*y, k=j*N+i; if(q<=0) continue;
    const z=Math.sqrt(q); inA[k]=1; xA[k]=x; yA[k]=y; zA[k]=z; dlA[k]=Math.atan2(x,z)/(2*Math.PI); vA[k]=0.5-Math.atan2(y*fl,Math.sqrt(Math.max(1-y*y,1e-12)))/Math.PI; shA[k]=0.2+0.8*Math.pow(z,0.6); } }
  G={dlA,vA,shA,inA,xA,yA,zA}; if(geoCache.size>16) geoCache.clear(); geoCache.set(key,G); return G; }
// dessine la texture T sur un ellipsoïde (rayon équatorial R, aplatissement flat) ; uc = colonne de la carte au centre du disque
/* direction du Soleil vue de Jupiter, dans le repère du globe dessiné (x vers la droite = ouest, y vers le haut = pôle nord de Jupiter, z vers la Terre) */
function jupSunVec(ts){ try{ const rd=RD, a=ephI(EPH.jra,ts,1)*rd, d=ephI(EPH.jdec,ts)*rd, sa=ephI(EPH.sra,ts,1)*rd, sdd=ephI(EPH.sdec,ts)*rd, D=jDistAU(ts), Rs=(typeof LTAB!=='undefined'&&LTAB)?ltI('sR',ts):1;
  const v=(ra,de,r)=>[r*Math.cos(de)*Math.cos(ra),r*Math.cos(de)*Math.sin(ra),r*Math.sin(de)], J=v(a,d,D), S=v(sa,sdd,Rs), js=[S[0]-J[0],S[1]-J[1],S[2]-J[2]], n=Math.hypot(...js), u=js.map(q=>q/n);
  const zh=[-Math.cos(d)*Math.cos(a),-Math.cos(d)*Math.sin(a),-Math.sin(d)], nh=[-Math.sin(d)*Math.cos(a),-Math.sin(d)*Math.sin(a),Math.cos(d)], eh=[-Math.sin(a),Math.cos(a),0];
  const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2], sz=dot(u,zh), sN=dot(u,nh), sE=dot(u,eh), P=jnPA(ts)*rd;
  /* ciel : x = ouest (= −est), y = nord ; globe : axe y le long du pôle (angle de position P) */
  const sx=-sE, sy=sN, X=sx*Math.cos(P)+sy*Math.sin(P), Y=-sx*Math.sin(P)+sy*Math.cos(P); return [X,Y,sz]; }catch(_){ return null; } }
let MNK=0.9, MNG=1.06; /* assombrissement centre-bord de Jupiter (Minnaert, k = 0,9 : calé sur une image C11 du 3 nov. 2024) et gain */
/* ---------- lecteur commun de « … cette nuit » (Jupiter et Mars) : barre de temps, lecture, nuits, date, plage, heure exacte, temps réel ----------
   c = { P:'jn'|'mn', pl:'jupiter'|'mars', st:état (A, w, range, play, rt), set(A,garderHeure) : calcule la nuit (sans dessiner), draw(), sim : ms simulées par ms à ×1, below : « … sous l’horizon », first() : première nuit affichée } */
/* ---------- réglage de l’heure en cliquant ou en glissant sur un graphique de la nuit (hauteur, conditions, événements) ----------
   o = {pl:'jupiter'|'mars'|()=>planète, xts:ev=>heure|null, hit:ev=>(fonction d’ouverture)|null}
   souris : clic hors événement = heure ; glisser = défilement ; clic sans bouger sur un événement = son animation.
   tactile : glisser horizontal = défilement, glisser vertical = défilement de la page, toucher = heure ou événement. */
const PEV_SCR={};
function pevScrubSet(pl,q){ const c=PEV_SCR[pl]; if(!c||q==null) return; const st=c.st(); if(!st||!st.w) return; const sl=document.getElementById(c.P+'Sl'); if(!sl) return;
  c.ctl().stop(); sl.value=Math.max(0,Math.min(1000,(q-st.w[0])/(st.w[1]-st.w[0])*1000)); c.draw(); }
function pevScrubX(cv,ev){ const g=cv._geo; if(!g) return null; const r=cv.getBoundingClientRect(), X=ev.clientX-r.left; if(X<g.pl-2||X>g.w-g.pr+2) return null;
  return g.ta+Math.max(0,Math.min(1,(X-g.pl)/(g.w-g.pl-g.pr)))*(g.tb-g.ta); }
function pevTScrub(cv,o){ if(!cv||cv._tscrub) return; cv._tscrub=1; cv.style.touchAction='pan-y';
  const PL=()=>typeof o.pl==='function'?o.pl():o.pl, XT=ev=>o.xts?o.xts(ev):pevScrubX(cv,ev);
  let d=null;
  const fs=()=>window.FS&&FS.cv===cv;   /* plein écran : le graphique garde son propre comportement (clic = lecture/pause) */
  cv.addEventListener('pointerdown',ev=>{ if(ev.button>0||fs()) return; const h=o.hit?o.hit(ev):null, touch=ev.pointerType!=='mouse';
    d={x:ev.clientX,y:ev.clientY,h,touch,sc:false,mv:false};
    if(!h&&!touch){ const q=XT(ev); if(q!=null){ d.sc=true; pevScrubSet(PL(),q); try{ cv.setPointerCapture(ev.pointerId); }catch(_){} } } });
  cv.addEventListener('pointermove',ev=>{
    if(!d){ if(ev.pointerType==='mouse') cv.style.cursor=fs()?'':o.hit&&o.hit(ev)?'pointer':XT(ev)!=null?'col-resize':''; return; }
    const dx=ev.clientX-d.x, dy=ev.clientY-d.y;
    if(!d.sc&&Math.abs(dx)>(d.touch?8:4)&&Math.abs(dx)>Math.abs(dy)){ d.sc=true; d.mv=true; try{ cv.setPointerCapture(ev.pointerId); }catch(_){} }
    if(Math.hypot(dx,dy)>4) d.mv=true;
    if(d.sc){ ev.preventDefault(); const q=XT(ev); if(q!=null) pevScrubSet(PL(),q); } });
  const end=ev=>{ if(!d) return; const D=d; d=null;
    if(ev.type==='pointercancel'){ return; }
    if(!D.mv){ if(D.h){ D.h(); return; } if(D.touch){ const q=XT(ev); if(q!=null) pevScrubSet(PL(),q); } }
    const c=PEV_SCR[PL()]; if(c&&(D.sc||!D.mv)) try{ c.ctl().url(); }catch(_){} };
  cv.addEventListener('pointerup',end); cv.addEventListener('pointercancel',end);
  cv.addEventListener('pointerleave',()=>{ if(!d) cv.style.cursor=''; }); }
function pevNight(c){ const st=c.st, $=id=>document.getElementById(c.P+id), sl=$('Sl');
  const ts=()=>st.w[0]+(st.w[1]-st.w[0])*(+sl.value)/1000, url=()=>{ try{ pevSetUrl(c.pl,ts()); }catch(_){} }, toTs=q=>{ sl.value=Math.max(0,Math.min(1000,(q-st.w[0])/(st.w[1]-st.w[0])*1000)); };
  const stop=keepRt=>{ const wasRt=!keepRt&&st.rt&&st.rt.on; if(!keepRt&&st.rt){ st.rt.stop(); st.rt.touched=true; } if(st.play){ cancelAnimationFrame(st.play); st.play=null; url(); } else if(wasRt) url(); const b=$('Play'); b.textContent='▶'; b.title=t('Lecture'); wlSet(c.P,false); };
  const go=A=>{ stop(); c.set(A); c.draw(); url(); };
  const range=r=>{ const q=ts(), ch=st.range!==r; st.range=r; if(ch) tonRgUpd(c.pl); pevRgSave(c.pl,r); c.set(st.A,true); toTs(q); pevRgBtn(c.P+'Rg',r); c.draw(); };
  sl.oninput=()=>{ if(st.rt&&st.rt.on) st.rt.stop(); if(st.rt) st.rt.touched=true; c.draw(); }; sl.onchange=url;
  { const lv=$('Live'); if(lv){ lv.title=t('Aller à maintenant et suivre l’horloge'); lv.onclick=()=>{ if(st.rt.on) st.rt.stop(); else st.rt.start(true); }; } }   /* ● Maintenant : suit l’horloge ; un second clic arrête */
  $('Now').onclick=()=>{ stop(); if(st.range==='24'){ st.range='obs'; pevRgSave(c.pl,'obs'); tonRgUpd(c.pl); pevRgBtn(c.P+'Rg','obs'); } c.set(tonightStart()); c.draw(); pevSetUrl(c.pl,null); document.dispatchEvent(new Event('pevTonight')); };
  $('Date').min='2016-01-01'; $('Date').max='2035-12-31';
  pevDateField($('Date'),(y,m,d)=>{ const q=Date.UTC(y,m-1,d,20)-tzOff(Date.UTC(y,m-1,d,20))*3600000; go(nightStartOf(q)); });
  $('Prev').onclick=()=>go(st.A-DAY); $('Next').onclick=()=>go(st.A+DAY);
  $('Prev').title=t('Nuit précédente'); $('Next').title=t('Nuit suivante'); $('Stop').title=t('Arrêter et revenir au début'); $('Link').title=t('Copier un lien vers cette nuit et cette heure');
  $('Play').onclick=()=>{ const b=$('Play'); if(st.rt&&st.rt.on){ stop(); return; } if(st.rt) st.rt.touched=true; if(st.play){ stop(); return; } if(+sl.value>=1000) sl.value=0; b.textContent='⏸'; b.title=t('Pause'); wlSet(c.P,true);
    let last=performance.now(); const step=tm=>{ if(!st.play) return; st.play=requestAnimationFrame(step); if(tm-last<PEV_MINDT) return; const dt=Math.min(100,tm-last); last=tm;
      const W=st.w[1]-st.w[0], v=+sl.value+dt*c.sim*pevSpdVal(c.P+'Spd',c.sim)/W*1000;   /* vitesse en temps simulé : la même quelle que soit la plage */
      if(v>=1000){ if(st.range==='24'){ const A0=st.A, over=(v-1000)/1000*W; c.set(st.A+DAY,true); if(st.A!==A0){ sl.value=Math.min(1000,over/(st.w[1]-st.w[0])*1000); pevNightFlash(c.P); c.draw(); return; } }   /* plage 24 h : à midi, on passe à la nuit suivante */
        sl.value=1000; c.draw(); stop(); return; }
      sl.value=v; c.draw(); };
    st.play=requestAnimationFrame(step); };
  $('Stop').onclick=()=>{ stop(); sl.value=0; c.draw(); url(); };
  $('Link').onclick=ev=>pevCopy(pevShareUrl(c.pl,ts()),ev.currentTarget);
  $('Rg').onclick=()=>{ const r=st.range==='24'?'obs':'24';
    if(r==='obs'&&st.rt&&st.rt.on){ const now=Date.now(), ow=obsWin({tm:nightStartOf(now)+DAY/2});
      if(!ow||now<ow[0]||now>ow[1]){   /* temps réel hors de la période d’observation : le choix de l’utilisateur l’emporte — arrêt du temps réel, début de la prochaine période d’observation */
        st.rt.stop(); st.rt.touched=true; st.range='obs'; pevRgSave(c.pl,'obs'); tonRgUpd(c.pl); c.set(tonightStart()); sl.value=0; pevRgBtn(c.P+'Rg','obs'); c.draw(); url(); return; } }
    range(r); };
  const o={ts,getA:()=>st.A,set:A=>c.set(A),getW:()=>st.w,wide:()=>range('24'),sl,draw:c.draw};
  pevTimeLab(c.P+'Time',Object.assign({},o,{stopPlay:()=>stop(),url:q=>pevSetUrl(c.pl,q)}));
  st.rt=pevRt(Object.assign({},o,{P:c.P,pl:c.pl,spd:c.P+'Spd',play:c.P+'Play',stopPlay:k=>stop(k),below:c.below})); pevSpeed(c.P+'Spd',st.rt);
  /* init() : première nuit, ou nuit et heure du lien (une heure hors de la période d’observation ouvre la plage 24 h) — à appeler une fois le site d’observation appliqué */
  const init=()=>{ c.set(c.first());
    if(PEV_T){ c.set(nightStartOf(PEV_T)); if(PEV_T<st.w[0]||PEV_T>st.w[1]){ st.range='24'; pevRgSave(c.pl,'24'); tonRgUpd(c.pl); c.set(st.A,true); } toTs(PEV_T); if(!PEV_SW) setTimeout(()=>$('Panel').scrollIntoView({block:'start'}),700); }
    pevRgBtn(c.P+'Rg',st.range); };
  return {ts,stop,go,url,range,init}; }
