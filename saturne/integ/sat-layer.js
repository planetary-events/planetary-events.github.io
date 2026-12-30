/* ===================== Planetary Events — couche Saturne (avant la lecture des phénomènes) ===================== */
if(SATURNE){ try{
  const j=JSON.parse(document.getElementById('stab').textContent), bin=atob(j.b), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
  const a=new Int32Array(u8.buffer), n=j.n, col=k=>{ const r=j.keys.indexOf(k), f=new Array(n), sc=j.sc[r]; let c=0; for(let i=0;i<n;i++){ c+=a[r*n+i]; f[i]=c/sc; } return f; };
  D.events=[]; D.tr=[]; D.je=[]; D.eph={t0:j.t0,step:j.step,jra:col('kra').map(v=>((v%360)+360)%360),jdec:col('kdec'),sra:col('sra').map(v=>((v%360)+360)%360),sdec:col('sdec')};
  /* saison en cours : de la conjonction précédente à la suivante */
  const C=['2015-11-30','2016-12-10','2017-12-21','2019-01-02','2020-01-13','2021-01-24','2022-02-04','2023-02-16','2024-02-28','2025-03-12','2026-03-25','2027-04-07','2028-04-20','2029-05-04','2030-05-19','2031-06-03','2032-06-17','2033-07-02','2034-07-17','2035-08-01','2036-08-14'].map(d=>Date.parse(d+'T00:00:00Z'));
  const now=Date.now(); let i=0; while(i<C.length-2&&now>=C[i+1]) i++; D.meta.T0=C[i]; D.meta.NDAYS=Math.round((C[i+1]-C[i])/86400000);
}catch(e){ console.error(e); } }
/* filtres de la page pour Saturne : types de phénomènes et 8 satellites (avant la mise en place des filtres) */
if(SATURNE){ try{
  const SNG={fr:['Mimas','Encelade','Téthys','Dioné','Rhéa','Titan','Hypérion','Japet'],en:['Mimas','Enceladus','Tethys','Dione','Rhea','Titan','Hyperion','Iapetus'],nl:['Mimas','Enceladus','Tethys','Dione','Rhea','Titan','Hyperion','Iapetus'],de:['Mimas','Enceladus','Tethys','Dione','Rhea','Titan','Hyperion','Iapetus'],es:['Mimas','Encélado','Tetis','Dione','Rea','Titán','Hiperión','Jápeto'],it:['Mimas','Encelado','Teti','Dione','Rea','Titano','Iperione','Giapeto'],pt:['Mimas','Encélado','Tétis','Dione','Reia','Titã','Hipérion','Jápeto'],ja:['ミマス','エンケラドゥス','テティス','ディオネ','レア','タイタン','ヒペリオン','イアペトゥス'],zh:['土卫一','土卫二','土卫三','土卫四','土卫五','土卫六','土卫七','土卫八']}[LANG]||null;
  const N=SNG||['Mimas','Encelade','Téthys','Dioné','Rhéa','Titan','Hypérion','Japet'], SC=['#d9d9d9','#f2f2f2','#cfd6e6','#d6cfc4','#c8c8c8','#e6b86a','#b59a7a','#a8a39a'];
  const ft=document.getElementById('fType'); if(ft) ft.innerHTML=[['DT','#c58cff','Doubles transits'],['TR','#4fd1c5','Transits et ombres'],['SE','#cfd8e3','Éclipses par Saturne'],['SO','#8fa3c7','Occultations par Saturne'],['OC','var(--occ)','Occultations'],['EC','var(--ecl)','Éclipses'],['AN','#7fd3d3','Anneaux'],['DR','#e8c96a','Dates remarquables'],['OBJ','#5ad1ff','Passages de l’objet']]
    .map(([v,c,n])=>v==='OBJ'?`<span class="chip" data-v="OBJ" id="chipOBJ"><span class="dot" style="background:${c}"></span><span id="chipOBJtxt">${t(n)}</span></span>`:`<span class="chip on" data-v="${v}"><span class="dot" style="background:${c}"></span>${t(n)}</span>`).join('');
  const fs=document.getElementById('fSat'); if(fs) fs.innerHTML=N.slice(0,6).map((n,i)=>`<span class="chip on" data-v="${i+1}"><span class="dot" style="background:${SC[i]}"></span>${n}</span>`).join('');
  for(const id of ['fImpA','fDlA']){ const el=document.getElementById(id); if(el&&el.closest('.fgroup')) el.closest('.fgroup').style.display='none'; }
}catch(e){ console.error(e); } }
