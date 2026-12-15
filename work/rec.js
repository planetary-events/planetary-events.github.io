/* ===== Export de l'animation : MP4 (WebCodecs + muxeur maison), WebM (repli), GIF (encodeur maison) ===== */
let RECOPT={fmt:'mp4',what:'all'}; try{ const o=JSON.parse(localStorage.getItem('phemuRec')||'null'); if(o&&o.fmt) RECOPT=Object.assign(RECOPT,o); }catch(_){}
let EXPORTING=false, REC_CANCEL=false;
function baseDur(span){ return Math.max(12,Math.min(40,span/16)); }
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function recLayout(what){
  const els=what==='close'?[document.getElementById('cv1')]:['cv1','cv2','cv3','cv4'].map(id=>document.getElementById(id));
  const boxes=els.map(c=>{ const v=c.closest('.viz'); return {c,v,h:v.querySelector('h3'),r:v.getBoundingClientRect()}; });
  const x0=Math.min(...boxes.map(b=>b.r.left)), y0=Math.min(...boxes.map(b=>b.r.top)), x1=Math.max(...boxes.map(b=>b.r.right)), y1=Math.max(...boxes.map(b=>b.r.bottom));
  return {boxes,x0,y0,w:x1-x0,h:y1-y0};
}
function recCompose(ctx,L,sc,W,H){
  const HD=Math.round(54*sc*Math.max(1,560/L.w)**0.3), FT=Math.round(18*sc), PADc=Math.round(8*sc);
  ctx.fillStyle='#121a31'; ctx.fillRect(0,0,W,H);
  ctx.textBaseline='top'; ctx.fillStyle='#e6ebf7';
  const fs=Math.max(11,Math.round(17*sc*Math.max(1,560/L.w)**0.3));
  ctx.font=`700 ${fs}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
  const tt=document.getElementById('dTitle').textContent, tl=document.getElementById('tlabel').textContent.replace(/\s+/g,' ').trim();
  const fit=(s,f,max)=>{ ctx.font=f; if(ctx.measureText(s).width<=max) return s; while(s.length>3&&ctx.measureText(s+'…').width>max) s=s.slice(0,-1); return s+'…'; };
  let f1=`700 ${fs}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`; ctx.fillText(fit(tt,f1,W-2*PADc),PADc,Math.round(PADc*0.8));
  const f2=`${Math.round(fs*0.8)}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`; ctx.fillStyle='#ffd27a'; ctx.fillText(fit(tl,f2,W-2*PADc),PADc,Math.round(PADc*0.8+fs*1.35));
  const oy=HD;
  for(const b of L.boxes){
    const x=(b.r.left-L.x0)*sc, y=oy+(b.r.top-L.y0)*sc, w=b.r.width*sc, h=b.r.height*sc;
    ctx.fillStyle='#070b18'; ctx.strokeStyle='#26335a'; ctx.lineWidth=Math.max(1,sc);
    ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x,y,w,h,8*sc); else ctx.rect(x,y,w,h); ctx.fill(); ctx.stroke();
    const hr=b.h.getBoundingClientRect(); ctx.fillStyle='#9aa7c7';
    const hs=Math.max(9,Math.round(parseFloat(getComputedStyle(b.h).fontSize)*sc));
    const f3=`600 ${hs}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;
    ctx.fillText(fit(b.h.textContent.toUpperCase(),f3,hr.width*sc),(hr.left-L.x0)*sc,oy+(hr.top-L.y0)*sc);
    const cr=b.c.getBoundingClientRect(); ctx.drawImage(b.c,(cr.left-L.x0)*sc,oy+(cr.top-L.y0)*sc,cr.width*sc,cr.height*sc);
  }
  ctx.fillStyle='#6f7ca0'; ctx.font=`${Math.max(9,Math.round(11*sc))}px system-ui,sans-serif`; ctx.textAlign='right';
  ctx.fillText('Xavier Meex — xaviermeex.github.io/Phemu-Jupiter',W-PADc,H-FT+Math.round(3*sc)); ctx.textAlign='left';
}
function recSize(L,maxW){ const sc=maxW/L.w; const hd=Math.round(54*sc*Math.max(1,560/L.w)**0.3), ft=Math.round(18*sc);
  let W=Math.round(L.w*sc), H=Math.round(L.h*sc)+hd+ft; W+=W%2; H+=H%2; return {sc,W,H}; }

/* --- MP4 muxeur minimal (une piste H.264, sans B-frames) --- */
function mp4Mux(samples,avcC,W,H,fps){
  const TS=fps*1000, DT=1000, N=samples.length, dur=N*DT;
  const u32=v=>[(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255], u16=v=>[(v>>8)&255,v&255], str=s=>[...s].map(c=>c.charCodeAt(0));
  const box=(type,...parts)=>{ const body=[].concat(...parts.map(p=>p instanceof Uint8Array?Array.from(p):p)); return [...u32(body.length+8),...str(type),...body]; };
  const full=(type,v,f,...p)=>box(type,[v,(f>>16)&255,(f>>8)&255,f&255],...p);
  const MAT=[...u32(0x10000),...u32(0),...u32(0),...u32(0),...u32(0x10000),...u32(0),...u32(0),...u32(0),...u32(0x40000000)];
  const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41'));
  let mdatLen=0; for(const s of samples) mdatLen+=s.b.length;
  const off=ftyp.length+8;
  const mvhd=full('mvhd',0,0,u32(0),u32(0),u32(1000),u32(Math.round(dur/TS*1000)),u32(0x10000),u16(0x100),new Array(10).fill(0),MAT,new Array(24).fill(0),u32(2));
  const tkhd=full('tkhd',0,3,u32(0),u32(0),u32(1),u32(0),u32(Math.round(dur/TS*1000)),new Array(8).fill(0),u16(0),u16(0),u16(0),u16(0),MAT,u32(W<<16),u32(H<<16));
  const mdhd=full('mdhd',0,0,u32(0),u32(0),u32(TS),u32(dur),u16(0x55c4),u16(0));
  const hdlr=full('hdlr',0,0,u32(0),str('vide'),new Array(12).fill(0),str('VideoHandler'),[0]);
  const avc1=box('avc1',new Array(6).fill(0),u16(1),new Array(16).fill(0),u16(W),u16(H),u32(0x480000),u32(0x480000),u32(0),u16(1),new Array(32).fill(0),u16(0x18),u16(0xffff),box('avcC',avcC));
  const stsd=full('stsd',0,0,u32(1),avc1);
  const stts=full('stts',0,0,u32(1),u32(N),u32(DT));
  const keys=[]; samples.forEach((s,i)=>{ if(s.key) keys.push(...u32(i+1)); });
  const stss=full('stss',0,0,u32(keys.length/4),keys);
  const stsc=full('stsc',0,0,u32(1),u32(1),u32(N),u32(1));
  const sz=[]; for(const s of samples) sz.push(...u32(s.b.length));
  const stsz=full('stsz',0,0,u32(0),u32(N),sz);
  const stco=full('stco',0,0,u32(1),u32(off));
  const stbl=box('stbl',stsd,stts,stss,stsc,stsz,stco);
  const minf=box('minf',full('vmhd',0,1,new Array(8).fill(0)),box('dinf',full('dref',0,0,u32(1),full('url ',0,1))),stbl);
  const moov=box('moov',mvhd,box('trak',tkhd,box('mdia',mdhd,hdlr,minf)));
  const parts=[new Uint8Array(ftyp),new Uint8Array([...u32(mdatLen+8),...str('mdat')]),...samples.map(s=>s.b),new Uint8Array(moov)];
  return new Blob(parts,{type:'video/mp4'});
}

/* --- GIF : palette médiane, frames différentielles, LZW --- */
function medianCut(px,n){
  let boxes=[{p:px}];
  const stat=b=>{ let mn=[255,255,255],mx=[0,0,0]; const p=b.p; for(let i=0;i<p.length;i+=3) for(let c=0;c<3;c++){ const v=p[i+c]; if(v<mn[c])mn[c]=v; if(v>mx[c])mx[c]=v; }
    const r=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]]; b.ch=r.indexOf(Math.max(...r)); b.score=Math.max(...r)*Math.sqrt(p.length/3); };
  stat(boxes[0]);
  while(boxes.length<n){ let bi=-1,bs=0; boxes.forEach((b,i)=>{ if(b.p.length>3&&b.score>bs){bs=b.score;bi=i;} }); if(bi<0) break;
    const b=boxes[bi], c=b.ch, cnt=b.p.length/3, idx=new Uint32Array(cnt); for(let i=0;i<cnt;i++) idx[i]=i;
    idx.sort((a,z)=>b.p[a*3+c]-b.p[z*3+c]); const h=cnt>>1, A=new Uint8Array(h*3), B=new Uint8Array((cnt-h)*3);
    for(let i=0;i<cnt;i++){ const s=idx[i]*3, D=i<h?A:B, o=(i<h?i:i-h)*3; D[o]=b.p[s];D[o+1]=b.p[s+1];D[o+2]=b.p[s+2]; }
    const nA={p:A},nB={p:B}; stat(nA); stat(nB); boxes.splice(bi,1,nA,nB); }
  const pal=new Uint8Array(768); boxes.forEach((b,k)=>{ let s=[0,0,0]; const m=b.p.length/3; for(let i=0;i<b.p.length;i+=3){s[0]+=b.p[i];s[1]+=b.p[i+1];s[2]+=b.p[i+2];} for(let c=0;c<3;c++) pal[k*3+c]=Math.round(s[c]/m); });
  return {pal,n:boxes.length};
}
function GifWriter(W,H,pal,delay){
  const out=[]; let buf=[]; const flush=()=>{ if(buf.length){ out.push(new Uint8Array(buf)); buf=[]; } };
  const b=(...a)=>{ for(const v of a) buf.push(v); }, w16=v=>b(v&255,(v>>8)&255);
  b(...[...'GIF89a'].map(c=>c.charCodeAt(0))); w16(W); w16(H); b(0xF7,0,0); for(let i=0;i<768;i++) buf.push(pal[i]);
  b(0x21,0xFF,11,...[...'NETSCAPE2.0'].map(c=>c.charCodeAt(0)),3,1,0,0,0);
  const dict=new Int32Array(4096*256); let gen=1;
  function lzw(ix){
    const minCS=8, CLEAR=256, EOI=257; let cs=9, next=258, cur=0, nb=0, blk=[];
    const emit=code=>{ cur|=code<<nb; nb+=cs; while(nb>=8){ blk.push(cur&255); cur>>>=8; nb-=8; if(blk.length===255){ buf.push(255,...blk); blk=[]; if(buf.length>1<<20) flush(); } } };
    b(minCS); gen++; emit(CLEAR);
    let pre=ix[0];
    for(let i=1;i<ix.length;i++){ const k=ix[i], key=pre*256+k, v=dict[key];
      if((v>>>12)===gen){ pre=v&4095; continue; }
      emit(pre);
      if(next<4096){ dict[key]=(gen<<12)|next; next++; if(next>(1<<cs)&&cs<12) cs++; }
      else { emit(CLEAR); gen++; cs=9; next=258; }
      pre=k; }
    emit(pre); emit(EOI); if(nb>0) blk.push(cur&255);
    if(blk.length) buf.push(blk.length,...blk); buf.push(0);
  }
  return { frame(ix,x,y,w,h,trans){ b(0x21,0xF9,4,(1<<2)|(trans?1:0),delay&255,(delay>>8)&255,255,0); b(0x2C); w16(x);w16(y);w16(w);w16(h); b(0); lzw(ix); flush(); },
           end(){ b(0x3B); flush(); return new Blob(out,{type:'image/gif'}); } };
}

async function exportAnim(){
  if(!cur||EXPORTING) return; const fmt=RECOPT.fmt, what=RECOPT.what;
  stopPlay(); EXPORTING=true; REC_CANCEL=false; const prog=document.getElementById('recProg'), goB=document.getElementById('recGo'), cB=document.getElementById('recCancel');
  goB.disabled=true; cB.style.display=''; playBtn.disabled=true; prog.textContent=t('Préparation…');
  const sMin=+sl.min, sMax=+sl.max, span=sMax-sMin, keep=+sl.value, dur=baseDur(span)/SPEED;
  const L=recLayout(what); const isGif=fmt==='gif';
  const {sc,W,H}=recSize(L, isGif?(what==='close'?480:640):(what==='close'?960:1280));
  const oc=document.createElement('canvas'); oc.width=W; oc.height=H; const ox=oc.getContext('2d',{willReadFrequently:isGif});
  const fps=isGif?Math.max(4,Math.min(12,Math.floor(360/dur))):25, N=Math.max(2,Math.round(dur*fps));
  const frameAt=i=>{ sl.value=sMin+span*i/(N-1); drawDetail(); recCompose(ox,L,sc,W,H); };
  const base=(cur.k==='NIGHT'?'nuit':cur.k)+'_'+new Date(sliderTime()).toISOString().slice(0,16).replace(/[-:]/g,'').replace('T','_');
  let blob=null, ext='';
  try{
    if(isGif){
      const S=[]; const ns=Math.min(8,N); for(let j=0;j<ns;j++){ frameAt(Math.round(j*(N-1)/Math.max(1,ns-1))); const d=ox.getImageData(0,0,W,H).data; for(let p=0;p<d.length;p+=4*3){ S.push(d[p],d[p+1],d[p+2]); } }
      const {pal,n}=medianCut(new Uint8Array(S),255);
      const cache=new Int16Array(32768).fill(-1);
      const near=(r,g,bb)=>{ const k=(r>>3)<<10|(g>>3)<<5|(bb>>3); let v=cache[k]; if(v>=0) return v; let bd=1e9; for(let q=0;q<n;q++){ const dr=pal[q*3]-r,dg=pal[q*3+1]-g,db=pal[q*3+2]-bb, dd=dr*dr*2+dg*dg*4+db*db*3; if(dd<bd){bd=dd;v=q;} } cache[k]=v; return v; };
      const G=GifWriter(W,H,pal,Math.round(100/fps)); let prev=null; const ix=new Uint8Array(W*H);
      for(let i=0;i<N;i++){ if(REC_CANCEL) throw 'cancel';
        frameAt(i); const d=ox.getImageData(0,0,W,H).data; for(let p=0,q=0;q<ix.length;p+=4,q++) ix[q]=near(d[p],d[p+1],d[p+2]);
        if(!prev){ G.frame(ix,0,0,W,H,false); prev=ix.slice(); }
        else { let x0=W,y0=H,x1=-1,y1=-1; for(let y=0;y<H;y++){ const r=y*W; for(let x=0;x<W;x++) if(ix[r+x]!==prev[r+x]){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; } }
          if(x1<0){ x0=0;y0=0;x1=0;y1=0; } const w=x1-x0+1,h=y1-y0+1, sub=new Uint8Array(w*h);
          for(let y=0;y<h;y++){ const r=(y+y0)*W+x0; for(let x=0;x<w;x++){ const v=ix[r+x]; sub[y*w+x]=v===prev[r+x]?255:v; prev[r+x]=v; } }
          G.frame(sub,x0,y0,w,h,true); }
        if(i%3===0){ prog.textContent=t('Encodage… {0} %',Math.round(100*i/N)); await sleep(0); } }
      blob=G.end(); ext='gif';
    } else if(window.VideoEncoder&&window.VideoFrame){
      let cfg=null; const bitrate=Math.round(W*H*fps*0.09);
      for(const codec of ['avc1.42e033','avc1.42e028','avc1.4d0028','avc1.640028']){ const c={codec,width:W,height:H,bitrate,framerate:fps,avc:{format:'avc'}}; try{ const r=await VideoEncoder.isConfigSupported(c); if(r.supported){ cfg=c; break; } }catch(_){} }
      if(!cfg) throw 'nocodec';
      const samples=[]; let avcC=null, err=null;
      const enc=new VideoEncoder({output:(ch,meta)=>{ if(meta&&meta.decoderConfig&&meta.decoderConfig.description) avcC=new Uint8Array(meta.decoderConfig.description.buffer?meta.decoderConfig.description.buffer:meta.decoderConfig.description); const u=new Uint8Array(ch.byteLength); ch.copyTo(u); samples.push({b:u,key:ch.type==='key'}); }, error:e=>{err=e;}});
      enc.configure(cfg);
      for(let i=0;i<N;i++){ if(REC_CANCEL||err) break; frameAt(i);
        const vf=new VideoFrame(oc,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)}); enc.encode(vf,{keyFrame:i%(fps*2)===0}); vf.close();
        while(enc.encodeQueueSize>3) await sleep(2);
        if(i%3===0){ prog.textContent=t('Encodage… {0} %',Math.round(100*i/N)); await sleep(0); } }
      if(REC_CANCEL){ try{enc.close();}catch(_){} throw 'cancel'; }
      await enc.flush(); enc.close(); if(err||!avcC||!samples.length) throw (err||'noavc');
      blob=mp4Mux(samples,avcC,W,H,fps); ext='mp4';
    } else if(window.MediaRecorder&&oc.captureStream){
      const mt=['video/mp4;codecs=avc1','video/webm;codecs=vp9','video/webm'].find(m=>MediaRecorder.isTypeSupported(m)); if(!mt) throw 'nocodec';
      const st=oc.captureStream(0), tr=st.getVideoTracks()[0], mr=new MediaRecorder(st,{mimeType:mt,videoBitsPerSecond:Math.round(W*H*fps*0.12)}), ch=[];
      mr.ondataavailable=e=>{ if(e.data.size) ch.push(e.data); }; const done=new Promise(r=>mr.onstop=r);
      frameAt(0); mr.start(); const t0=performance.now();
      for(let i=0;i<N;i++){ if(REC_CANCEL) break; frameAt(i); tr.requestFrame? tr.requestFrame(): st.requestFrame&&st.requestFrame();
        const wait=t0+(i+1)*1000/fps-performance.now(); await sleep(Math.max(0,wait)); if(i%3===0) prog.textContent=t('Enregistrement en temps réel… {0} %',Math.round(100*i/N)); }
      mr.stop(); await done; if(REC_CANCEL) throw 'cancel';
      ext=mt.includes('mp4')?'mp4':'webm'; blob=new Blob(ch,{type:mt.split(';')[0]});
    } else throw 'nocodec';
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`phemu_${base}.${ext}`; document.body.appendChild(a); a.click();
    setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },4000);
    prog.textContent=t('Terminé : {0} ({1})',`${ext.toUpperCase()} ${W}×${H}`,(blob.size/1048576).toFixed(1).replace('.',LANG==='en'||LANG==='ja'||LANG==='zh'?'.':',')+' Mo'.replace('Mo',t('Mo')));
  }catch(x){ prog.textContent= x==='cancel'?t('Annulé'):t('Exportation impossible dans ce navigateur'); if(x!=='cancel'&&x!=='nocodec') console.error(x); }
  finally{ EXPORTING=false; sl.value=keep; drawDetail(); goB.disabled=false; cB.style.display='none'; playBtn.disabled=false; }
}
(function(){
  const rb=document.getElementById('recBtn'), bar=document.getElementById('recBar'), f=document.getElementById('recFmt'), w=document.getElementById('recWhat');
  f.value=RECOPT.fmt; w.value=RECOPT.what;
  const sv=()=>{ RECOPT={fmt:f.value,what:w.value}; try{ localStorage.setItem('phemuRec',JSON.stringify(RECOPT)); }catch(_){} };
  f.onchange=sv; w.onchange=sv;
  rb.onclick=()=>{ bar.style.display=bar.style.display==='none'?'flex':'none'; };
  document.getElementById('recGo').onclick=exportAnim;
  document.getElementById('recCancel').onclick=()=>{ REC_CANCEL=true; };
})();
