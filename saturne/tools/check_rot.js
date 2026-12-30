// Vérifie l'orientation des satellites : méridien origine UAI (W0 + W1·d) contre rotation synchrone (0° tourné vers Saturne, 90° O en tête)
const fs=require('fs'), path=require('path'), D=path.join(__dirname,'..');
const F={stab:'ltab_sat.json',rtau:'rings_tau.json',rcol:'rings_col.json',rbjj:'rings_bjj.json'};
global.document={getElementById:id=>({textContent:fs.readFileSync(path.join(D,F[id]),'utf8')})};
global.atob=s=>Buffer.from(s,'base64').toString('binary');
const FIN=fs.readFileSync(path.join(D,'integ','fin-saturne.js'),'utf8');
require('vm').runInThisContext(FIN.slice(FIN.indexOf('/* ---------- Saturne : géométrie'),FIN.indexOf('/* ---------- Saturne cette nuit (page de travail'))+';globalThis.X={satGeom,V3,SK};');
const {satGeom,V3,SK}=X, RAD=Math.PI/180;
const lab=process.argv[2]||'2026-2027', SD=path.join(D,'..','work','saisons');
const S=JSON.parse(fs.readFileSync(path.join(SD,'saturne-'+lab+'.json'))), b=fs.readFileSync(path.join(SD,S.pos.f)), P={S,I32:new Int32Array(b.buffer,b.byteOffset,b.length/4)};
const ROT={1:[40.66,-0.036,83.52,-0.004,333.46,381.9945550],2:[40.66,-0.036,83.52,-0.004,6.32,262.7318996],3:[40.66,-0.036,83.52,-0.004,8.95,190.6979085],
  4:[40.66,-0.036,83.52,-0.004,357.6,131.5349316],5:[40.38,-0.036,83.55,-0.004,235.16,79.6900478],6:[39.4827,0,83.4279,0,186.5855,22.5769768],8:[318.16,-3.949,75.03,-1.143,355.2,4.5379572]};
const NM={1:'Mimas',2:'Encelade',3:'Téthys',4:'Dioné',5:'Rhéa',6:'Titan',8:'Japet'};
for(const s of [1,2,3,4,5,6,8]){ const out=[];
  for(let k=0;k<6;k++){ const ts=S.A+ (S.B-S.A)*(k+0.5)/6, G=satGeom(ts,P); const r=G.sat[s]; if(!r) continue; const tl=ts-G.tau, d=(tl+SK.TT)/86400000+2440587.5-2451545, T=d/36525, R=ROT[s];
    const a=(R[0]+R[1]*T)*RAD, de=(R[2]+R[3]*T)*RAD, Pm=[Math.cos(de)*Math.cos(a),Math.cos(de)*Math.sin(a),Math.sin(de)];
    const Q=V3.n(V3.cr([0,0,1],Pm)), Wd=((R[4]+R[5]*d)%360+360)%360, M=V3.add(V3.s(Q,Math.cos(Wd*RAD)),V3.s(V3.cr(Pm,Q),Math.sin(Wd*RAD)));
    const toS=V3.s(r,-1), Xb=V3.n(V3.sub(toS,V3.s(Pm,V3.dot(toS,Pm)))), Yb=V3.cr(Pm,Xb);
    out.push((Math.atan2(V3.dot(M,Yb),V3.dot(M,Xb))/RAD).toFixed(1)); }
  console.log(NM[s].padEnd(9),'écart méridien UAI − direction de Saturne (°, + vers l’est) :',out.join('  ')); }
