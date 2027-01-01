/* ---------- rendu des globes texturés par la carte graphique (WebGL) ; repli automatique sur le calcul pixel par pixel ---------- */
const GL={ok:null,c:null,g:null,p:null,tex:new WeakMap(),u:{},W:0,H:0};
function glInit(){ if(GL.ok!==null) return GL.ok; GL.ok=false;
  try{ if(/[?&]nogl\b/.test(location.search)) return false;
    const c=document.createElement('canvas'), g=c.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false,alpha:true}); if(!g) return false;
    const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs=`precision highp float;
uniform sampler2D T; uniform vec2 O; uniform float HB; uniform vec3 MA; uniform vec3 MB; uniform vec4 G; uniform float UC; uniform vec4 L; uniform vec3 S; uniform float ED;
uniform vec3 JD; uniform vec4 SC; uniform vec4 Q0; uniform vec4 Q1; uniform vec4 Q2; uniform vec3 SM; uniform vec2 SA; uniform vec4 MU0; uniform vec3 MU1;
float ov(float r1,float r2,float d){ if(d>=r1+r2) return 0.; if(d<=abs(r1-r2)) return 3.14159265*min(r1,r2)*min(r1,r2);
  float a=r1*r1*acos(clamp((d*d+r1*r1-r2*r2)/(2.*d*r1),-1.,1.)), b=r2*r2*acos(clamp((d*d+r2*r2-r1*r1)/(2.*d*r2),-1.,1.)), c=0.5*sqrt(max(0.,(-d+r1+r2)*(d+r1-r2)*(d-r1+r2)*(d+r1+r2))); return a+b-c; }
float occS(vec3 P,vec4 Q){ if(Q.w<=0.) return 1.; vec3 D=Q.xyz-P; float al=dot(D,SM); if(al<=0.) return 1.; float sep=length(D-al*SM)/al, aT=Q.w/length(D); return 1.-ov(SA.x,aT,sep)/(3.14159265*SA.x*SA.x); }
/* part du disque solaire visible depuis le point P (rayons de Jupiter) : Jupiter (bord droit : le Soleil est minuscule devant lui) puis les autres satellites */
float sunVis(vec3 P){ vec3 PJ=P+JD; float dJ=length(PJ); vec3 toJ=-PJ/dJ; float aJ=asin(min(1.,1./dJ)), sep=atan(length(cross(SM,toJ)),dot(SM,toJ)), c=clamp((sep-aJ)/SA.x,-1.,1.);
  float v=1.-(acos(c)-c*sqrt(1.-c*c))/3.14159265; return v*occS(P,Q0)*occS(P,Q1)*occS(P,Q2); }
void main(){ float X=O.x+gl_FragCoord.x, Y=O.y+(HB-gl_FragCoord.y);
  float lx=MA.x*X+MA.y*Y+MA.z, ly=MB.x*X+MB.y*Y+MB.z;
  float nx=(lx-G.x)/G.z, ny=-(ly-G.y)/G.w, r2=nx*nx+ny*ny; if(r2>=1.) discard;
  float z=sqrt(1.-r2); vec2 uv=vec2(UC+atan(nx,z)/6.28318530718, 0.5-atan(clamp(ny,-1.,1.)*G.z/G.w,sqrt(max(1.-ny*ny,1e-12)))/3.14159265359);
  vec3 c=texture2D(T,uv).rgb; float s;
  if(L.x>0.5){ float m0=dot(vec3(nx,ny,z),S), mu=max(z,0.03);
    if(L.y>0.5){ float e=max(m0,0.); s=min(1.1,pow(e+1e-6,0.6)*pow(mu,-0.4)); }
    else { float e=max(m0+0.035,0.)/1.035; s=min(1.12,pow(e+1e-6,L.z)*pow(mu,L.z-1.))*L.w; } }
  else s=0.2+0.8*pow(z,0.6);
  if(SA.y>0.5) s*=sunVis(SC.xyz+SC.w*vec3(nx,ny,-z));
  if(MU1.z>0.5){ float rho=length(vec2(nx*MU0.z-MU0.x,ny*MU0.z-MU0.y))/MU0.w; s*=1.-ov(MU1.y,MU1.x,rho)/(3.14159265*MU1.y*MU1.y); }
  float a=clamp((1.-sqrt(r2))*ED,0.,1.);
  gl_FragColor=vec4(c*s*a,a); }`;
    const sh=(t,src)=>{ const o=g.createShader(t); g.shaderSource(o,src); g.compileShader(o); if(!g.getShaderParameter(o,g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const pr=g.createProgram(); g.attachShader(pr,sh(g.VERTEX_SHADER,vs)); g.attachShader(pr,sh(g.FRAGMENT_SHADER,fs)); g.linkProgram(pr); if(!g.getProgramParameter(pr,g.LINK_STATUS)) throw new Error('link');
    g.useProgram(pr); const b=g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER,b); g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);
    const loc=g.getAttribLocation(pr,'p'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc,2,g.FLOAT,false,0,0);
    for(const k of ['T','O','HB','MA','MB','G','UC','L','S','ED','SC','Q0','Q1','Q2','SM','SA','MU0','MU1','JD']) GL.u[k]=g.getUniformLocation(pr,k);
    GL.pa=loc;
    /* ombres des satellites : pénombre = fraction du disque solaire masquée (petits angles calculés sans arccos, précis en simple précision) */
    const fs2=`precision highp float;
uniform vec2 O; uniform float HB; uniform vec3 MA; uniform vec3 MB; uniform vec4 G; uniform vec3 S; uniform vec3 SV; uniform vec3 P;
float ov(float r1,float r2,float d){ if(d>=r1+r2) return 0.; if(d<=abs(r1-r2)) return 3.14159265*min(r1,r2)*min(r1,r2);
  float a=r1*r1*acos(clamp((d*d+r1*r1-r2*r2)/(2.*d*r1),-1.,1.)), b=r2*r2*acos(clamp((d*d+r2*r2-r1*r1)/(2.*d*r2),-1.,1.)), c=0.5*sqrt(max(0.,(-d+r1+r2)*(d+r1-r2)*(d-r1+r2)*(d+r1+r2))); return a+b-c; }
void main(){ float X=O.x+gl_FragCoord.x, Y=O.y+(HB-gl_FragCoord.y);
  float lx=MA.x*X+MA.y*Y+MA.z, ly=MB.x*X+MB.y*Y+MB.z, u=(lx-G.x)/G.z, v=-(ly-G.y)/G.z, q=1.-u*u-(v*G.w)*(v*G.w); if(q<=0.) discard;
  vec3 D=S-vec3(u,v,-sqrt(q)); float al=dot(D,SV); if(al<=0.) discard;
  float sep=length(D-al*SV)/al, aT=P.y/length(D); if(sep>=P.x+aT) discard;
  float f=ov(P.x,aT,sep)/P.z; gl_FragColor=vec4(0.,0.,0.,clamp(0.94*f,0.,0.94)); }`;
    const p2=g.createProgram(); g.attachShader(p2,sh(g.VERTEX_SHADER,vs)); g.attachShader(p2,sh(g.FRAGMENT_SHADER,fs2)); g.linkProgram(p2); if(!g.getProgramParameter(p2,g.LINK_STATUS)) throw new Error('link2');
    /* Mars : face nocturne, zones magnétiques et carte (réaliste ou magnétique), comme le calcul pixel par pixel */
    const fs3=`precision highp float;
uniform sampler2D T; uniform sampler2D Zt; uniform vec2 O; uniform float HB; uniform vec4 V; uniform vec4 WN; uniform vec3 DC; uniform vec3 SS; uniform vec4 F;
const float RD=0.0174532925;
void main(){ float X=O.x+gl_FragCoord.x, Y=O.y+(HB-gl_FragCoord.y);
  float u=(X/V.w-V.x)/V.z, v=(Y/V.w-V.y)/V.z, r2=u*u+v*v; if(r2>1.) discard;
  float z=sqrt(1.-r2), xw=u*WN.x+v*WN.y, yn=u*WN.z+v*WN.w;
  float la=asin(clamp(yn*DC.x+z*DC.y,-1.,1.))/RD, lo=DC.z+atan(-xw,z*DC.x-yn*DC.y)/RD;
  vec3 mv=vec3(cos(la*RD)*cos(-lo*RD),cos(la*RD)*sin(-lo*RD),sin(la*RD)); float lit=dot(mv,SS);
  float tu=(180.-lo)/360.; if(F.w>0.5) tu=fract(tu);
  vec3 b=F.x>0.5?texture2D(T,vec2(tu,(90.-la)/180.)).rgb*255.:(F.z>0.5?vec3(40.,32.,30.):vec3(196.,112.,72.));
  vec3 c=lit>0.?b*(0.45+0.6*pow(lit,0.45)):b*0.13+vec3(10.,8.,14.);
  if(F.y<0.5&&la<5.){ float mz=floor(texture2D(Zt,vec2(fract((360.-lo)/360.),clamp((90.-la)/180.,0.,0.9999))).r*2.55+0.5);
    if(mz>1.5) c=lit>0.?vec3(c.r*.55+60.,c.g*.45+20.,c.b*.5+120.):vec3(70.,40.,115.);
    else if(mz>0.5) c=lit>0.?vec3(c.r*.8+28.,c.g*.75+10.,c.b*.8+55.):c+vec3(18.,8.,38.); }
  gl_FragColor=vec4(clamp(c/255.,0.,1.),1.); }`;
    const p3=g.createProgram(); g.attachShader(p3,sh(g.VERTEX_SHADER,vs)); g.attachShader(p3,sh(g.FRAGMENT_SHADER,fs3)); g.linkProgram(p3); if(!g.getProgramParameter(p3,g.LINK_STATUS)) throw new Error('link3');
    GL.p3=p3; GL.u3={}; for(const k of ['T','Zt','O','HB','V','WN','DC','SS','F']) GL.u3[k]=g.getUniformLocation(p3,k); GL.pa3=g.getAttribLocation(p3,'p');
    GL.p2=p2; GL.u2={}; for(const k of ['O','HB','MA','MB','G','S','SV','P']) GL.u2[k]=g.getUniformLocation(p2,k); GL.pa2=g.getAttribLocation(p2,'p');
    c.addEventListener('webglcontextlost',ev=>{ ev.preventDefault(); GL.ok=false; GL.tex=new WeakMap(); });
    GL.c=c; GL.g=g; GL.p=pr; GL.ok=true;
    /* auto-test : une petite sphère blanche doit réellement apparaître dans un canevas 2D, sinon retour au calcul pixel par pixel */
    const tc=document.createElement('canvas'); tc.width=tc.height=16; const tx=tc.getContext('2d'), td=new Uint8ClampedArray(4*4*4).fill(255);
    if(!glSphere(tx,{w:4,h:4,d:td},8,8,7,1,2,undefined,null,false)) throw new Error('test');
    const px=tx.getImageData(8,8,1,1).data; GL.tex=new WeakMap(); if(!(px[3]>200&&px[0]>100)) throw new Error('test-px '+px.join(','));
  }catch(e){ GL.ok=false; try{ console.warn('WebGL désactivé :',e&&e.message); }catch(_){} } return GL.ok; }
function glTex(T){ const g=GL.g; let o=GL.tex.get(T.d); if(o) return o;
  o=g.createTexture(); g.bindTexture(g.TEXTURE_2D,o); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,T.w,T.h,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(T.d.buffer,T.d.byteOffset,T.d.length));
  const pot=(T.w&(T.w-1))===0&&(T.h&(T.h-1))===0;
  if(pot){ g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT); }
  else { g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE); }
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR); g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  GL.tex.set(T.d,o); return o; }
/* dessine la carte T sur l'ellipsoïde (cx, cy, R, aplatissement flat) dans le contexte 2D x, en pixels réels de l'écran (zoom et rotation compris) */
function glUse(pr,loc){ const g=GL.g; g.useProgram(pr); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc,2,g.FLOAT,false,0,0); }
function glReg(Wb,Hb){ const g=GL.g; if(Wb>GL.W||Hb>GL.H){ GL.W=Math.max(GL.W,Wb); GL.H=Math.max(GL.H,Hb); GL.c.width=GL.W; GL.c.height=GL.H; } g.viewport(0,0,Wb,Hb); g.clearColor(0,0,0,0); g.clear(g.COLOR_BUFFER_BIT); }
/* globe de Mars par la carte graphique ; zones : fonction (la, loW) → 0/1/2 ; renvoie false si WebGL indisponible */
function glMars(x,T,zoneFn,X0,Y0,Wb,Hb,dpr,Sx,Sy,SR,wv,nv,cD,sD,CM,s,mmag,notReady){ if(!glInit()||Wb<=0||Hb<=0) return false;
  try{ const g=GL.g, U=GL.u3; glUse(GL.p3,GL.pa3); glReg(Wb,Hb);
    if(!GL.zt){ const a=new Uint8Array(360*180*4); for(let r=0;r<180;r++) for(let c=0;c<360;c++){ const v=zoneFn(89.5-r,(360-c-0.5+360)%360)*100, k=(r*360+c)*4; a[k]=v; a[k+3]=255; }
      const o=g.createTexture(); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D,o); g.texImage2D(g.TEXTURE_2D,0,g.RGBA,360,180,0,g.RGBA,g.UNSIGNED_BYTE,a);
      for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D,k,v); GL.zt=o; }
    g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D,GL.zt); g.uniform1i(U.Zt,1);
    const TT=T?(T.hi||T):null; g.activeTexture(g.TEXTURE0); if(TT) g.bindTexture(g.TEXTURE_2D,glTex(TT)); g.uniform1i(U.T,0);
    const pot=TT&&(TT.w&(TT.w-1))===0&&(TT.h&(TT.h-1))===0;
    g.uniform2f(U.O,X0,Y0); g.uniform1f(U.HB,Hb); g.uniform4f(U.V,Sx,Sy,SR,dpr); g.uniform4f(U.WN,wv[0],wv[1],nv[0],nv[1]); g.uniform3f(U.DC,cD,sD,CM); g.uniform3f(U.SS,s[0],s[1],s[2]);
    g.uniform4f(U.F,TT?1:0,mmag?1:0,notReady?1:0,pot?0:1); g.drawArrays(g.TRIANGLE_STRIP,0,4);
    x.save(); x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; x.imageSmoothingEnabled=false; x.drawImage(GL.c,0,GL.H-Hb,Wb,Hb,X0,Y0,Wb,Hb); x.restore(); return true; }
  catch(e){ GL.ok=false; return false; } }
/* ombre d’un satellite par la carte graphique ; BX..BH : zone en pixels réels ; renvoie false si WebGL indisponible */
function glShadow(x,cx,cy,R,S,sv,aS,Rs,A0,BX,BY,BW,BH,Mi){ if(!glInit()) return false;
  try{ const g=GL.g, U=GL.u2; glUse(GL.p2,GL.pa2); glReg(BW,BH);
    g.uniform2f(U.O,BX,BY); g.uniform1f(U.HB,BH); g.uniform3f(U.MA,Mi.a,Mi.c,Mi.e); g.uniform3f(U.MB,Mi.b,Mi.d,Mi.f); g.uniform4f(U.G,cx,cy,R,FLAT);
    g.uniform3f(U.S,S[0],S[1],S[2]); g.uniform3f(U.SV,sv[0],sv[1],sv[2]); g.uniform3f(U.P,aS,Rs,A0); g.drawArrays(g.TRIANGLE_STRIP,0,4);
    x.save(); x.setTransform(1,0,0,1,0,0); x.globalAlpha=1; x.imageSmoothingEnabled=false; x.drawImage(GL.c,0,GL.H-BH,BW,BH,BX,BY,BW,BH); x.restore(); return true; }
  catch(e){ GL.ok=false; return false; } }
function glSphere(x,T,cx,cy,R,flat,uc,lit,sun,sat,occ){ if(!(GL.ok===true||glInit())) return false;
  try{ glUse(GL.p,GL.pa); const g=GL.g, TT=T.hi||T, M=x.getTransform(), Mi=M.inverse(), sc=Math.hypot(M.a,M.b), C=M.transformPoint({x:cx,y:cy}), rd=R*sc*Math.max(1,1/flat)+2;
    const X0=Math.max(0,Math.floor(C.x-rd)), Y0=Math.max(0,Math.floor(C.y-rd)), X1=Math.min(x.canvas.width,Math.ceil(C.x+rd)), Y1=Math.min(x.canvas.height,Math.ceil(C.y+rd)); if(X1<=X0||Y1<=Y0) return true;
    const Wb=X1-X0, Hb=Y1-Y0; glReg(Wb,Hb);
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D,glTex(TT)); const U=GL.u;
    g.uniform1i(U.T,0); g.uniform2f(U.O,X0,Y0); g.uniform1f(U.HB,Hb); g.uniform3f(U.MA,Mi.a,Mi.c,Mi.e); g.uniform3f(U.MB,Mi.b,Mi.d,Mi.f);
    g.uniform4f(U.G,cx,cy,R,R/flat); g.uniform1f(U.UC,uc/T.w+(TT===T?0:(TT.du||0))/512); g.uniform4f(U.L,sun?1:0,sat?1:0,MNK,MNG);
    g.uniform3f(U.S,sun?sun[0]:0,sun?sun[1]:0,sun?sun[2]:1); g.uniform1f(U.ED,R*sc);
    if(occ){ g.uniform4f(U.SC,...occ.C); g.uniform4f(U.Q0,...occ.Q[0]); g.uniform4f(U.Q1,...occ.Q[1]); g.uniform4f(U.Q2,...occ.Q[2]); g.uniform3f(U.SM,...occ.SM); g.uniform3f(U.JD,...(occ.JD||[0,0,0])); g.uniform2f(U.SA,occ.aS,1); if(occ.M){ g.uniform4f(U.MU0,occ.M[0],occ.M[1],occ.M[2],occ.M[3]); g.uniform3f(U.MU1,occ.M[4],occ.M[5],1); } else g.uniform3f(U.MU1,0,0,0); } else { g.uniform2f(U.SA,0,0); g.uniform3f(U.MU1,0,0,0); }
    g.drawArrays(g.TRIANGLE_STRIP,0,4);
    x.save(); x.setTransform(1,0,0,1,0,0); x.globalAlpha=lit===undefined?1:lit; x.imageSmoothingEnabled=false; x.drawImage(GL.c,0,GL.H-Hb,Wb,Hb,X0,Y0,Wb,Hb); x.restore(); return true; }
  catch(e){ GL.ok=false; return false; } }
function texSphere(x,T,cx,cy,R,flat,uc,lit,sun,sat){
  if(glSphere(x,T,cx,cy,R,flat,uc,lit,sun,sat)) return;
  { const M=x.getTransform(); if(Math.hypot(M.a,M.b)>DPR()*1.01){ texSphereDev(x,T,cx,cy,R,flat,uc,lit,sun,sat); return; } }
  const q=Math.min(DPR(),EXPORT_DPR?4:2), N=Math.max(8,Math.min(900,Math.round(2*R*q))), Ny=Math.max(8,Math.round(N/flat));
  const G=sphereGeo(N,Ny,flat); let O=offCache.get(N+'x'+Ny);
  if(!O){ const c=document.createElement('canvas'); c.width=N; c.height=Ny; O={c,g:c.getContext('2d'),im:null}; O.im=O.g.createImageData(N,Ny); if(offCache.size>16) offCache.clear(); offCache.set(N+'x'+Ny,O); }
  const TT=texPick(T,N/2); if(TT!==T) uc=(uc*512/T.w+(TT.du||0))*TT.w/512;
  const d=O.im.data, td=TT.d, W=TT.w, H=TT.h;
  for(let k=0;k<N*Ny;k++){ const o=k*4; if(!G.inA[k]){ d[o+3]=0; continue; }
    let u=Math.floor(uc+G.dlA[k]*W)%W; if(u<0) u+=W; let v=Math.floor(G.vA[k]*H); if(v>=H) v=H-1;
    const p=(v*W+u)*4; let s=G.shA[k];
    if(sun){ /* loi de Minnaert (k = MNK) : I = μ0^k · μ^(k−1), μ0 = cos(incidence solaire), μ = cos(émergence vers la Terre) ; terminateur adouci par l’atmosphère */
      const m0=G.xA[k]*sun[0]+G.yA[k]*sun[1]+G.zA[k]*sun[2], mu=Math.max(G.zA[k],0.03);
      if(sat){ /* satellites sans atmosphère : terminateur net, Minnaert k = 0,6 (surfaces glacées et rocheuses) */ const e=Math.max(m0,0); s=Math.min(1.1,Math.pow(e,0.6)*Math.pow(mu,-0.4)); }
      else { const e=Math.max(m0+0.035,0)/1.035; s=Math.min(1.12,Math.pow(e,MNK)*Math.pow(mu,MNK-1))*MNG; } }
    d[o]=td[p]*s; d[o+1]=td[p+1]*s; d[o+2]=td[p+2]*s; d[o+3]=255; }
  O.g.putImageData(O.im,0,0);
  x.save(); x.globalAlpha=lit===undefined?1:lit; x.imageSmoothingEnabled=true; x.drawImage(O.c,cx-R,cy-R/flat,2*R,2*R/flat); x.restore();
}
// longitude (Ouest) du point subterrestre d'un satellite en rotation synchrone : 180° + angle orbital compté depuis la conjonction inférieure
function subLon(s,ts){ const o=moonsLow(ts)[s-1]; return ((180+Math.atan2(o.x,-o.z)*180/Math.PI)%360+360)%360; }
function jupiter(x,cx,cy,R){ if(!(R>0)) return;
  if(REAL&&TEX.j){ const T=TEX.j; texSphere(x,T,cx,cy,R,FLAT,TEX_GRS_U*T.w/512-(cmII(DRAW_TS)-grsL(DRAW_TS))*T.w/360,undefined,jupSunVec(DRAW_TS)); return; }
  if(REAL&&TEX_SRC.j){ x.fillStyle='#161c2c'; x.beginPath(); x.ellipse(cx,cy,R,R/FLAT,0,0,7); x.fill(); return; } /* carte pas encore prête : disque sombre (pas de schéma qui clignote) */
  const Rp=R/FLAT;
  x.save(); x.beginPath(); x.ellipse(cx,cy,R,Rp,0,0,7); x.clip();
  const g=x.createLinearGradient(0,cy-Rp,0,cy+Rp);
  const bands=[[0,'#c9b79a'],[.18,'#b89a78'],[.3,'#e3d6bd'],[.4,'#a8805e'],[.47,'#eadcc4'],[.53,'#eadcc4'],[.6,'#9e7552'],[.7,'#e1d2b6'],[.82,'#b89a78'],[1,'#c4b293']];
  bands.forEach(b=>g.addColorStop(b[0],b[1])); x.fillStyle=g; x.fillRect(cx-R,cy-Rp,2*R,2*Rp);
  const rg=x.createRadialGradient(cx,cy,R*0.55,cx,cy,R*1.02); rg.addColorStop(0,'rgba(0,0,0,0)'); rg.addColorStop(1,'rgba(0,0,0,.45)');
  x.fillStyle=rg; x.fillRect(cx-R,cy-Rp,2*R,2*Rp); x.restore();
}
/* méridiens centraux des trois systèmes, discrets, en bas à gauche de l’image du globe (« CM » dans toutes les langues) */
function cmTag(x,w,h,ts){ x.save(); x.font='11px system-ui'; x.textAlign='left'; x.textBaseline='alphabetic'; x.fillStyle='rgba(154,167,199,.85)'; let dy=0; try{ if(typeof FS!=='undefined'&&FS.cv===x.canvas){ const b=document.getElementById('fsBar'), r=x.canvas.getBoundingClientRect(); if(b&&r.height) dy=Math.max(0,r.bottom-b.getBoundingClientRect().top)*h/r.height; } }catch(_){}   /* plein écran : au-dessus de la barre */
  x.fillText(`CM I ${nf(cmSys(ts,1),1)}° · II ${nf(cmSys(ts,2),1)}° · III ${nf(cmSys(ts,3),1)}°`,10,h-9-dy); x.restore(); }
function drawGlobe(e,ts){
  const H=MHc?MHc.c1:Math.min(380,Math.max(250,cv1.clientWidth*0.62));
  const {x,w,h}=fitCanvas(cv1,H); x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const S=interpScene(e,ts); const ext=2.6;
  /* positions des satellites recalculées à l’instant exact (comme « Jupiter cette nuit ») : les images précalculées du phénomène sont espacées
     et leur indicateur « caché » basculait d’un coup — un satellite derrière Jupiter n’est caché que s’il l’est entièrement, le globe masque le reste */
  { const ML=moonsLow(ts); S.forEach((o,i)=>{ const m=ML[i]; if(!m) return; let X=m.x, Y=m.y; { const P=satXY(i+1,ts,m); X=P[0]; Y=P[1]; }
      o.x=X; o.y=Y; o.z=m.z; o.h=m.z>0&&Math.hypot(X,Y*FLAT)<1-RKM[i+1]/RJ*1.1; }); } const R=Math.min(w/2/ext, h/2/1.45); const cx=w/2, cy=h/2;
  zmApply(x,w,h,cx,cy,R,jTarget(e,ts));
  const inv=sats(e);
  // satellites derrière
  const order=S.map((o,i)=>i).sort((p,q)=>S[q].z-S[p].z);
  order.forEach(i=>{ const o=S[i]; if(o.z>0) drawMoon(x,o,i+1,cx,cy,R,inv); });
  jupiter(x,cx,cy,R);
  drawGRS(x,cx,cy,R,ts);
  S.forEach((o,i)=>{ if(o.sh){ const tr=TRL.find(q=>q.sh&&q.s===i+1&&q.t1<=ts&&ts<=q.t2); if(!(tr&&shadowPhys(x,cx,cy,R,tr,ts))){ const r=Math.max(2/ZS,RKM[i+1]/RJ*R*1.15); x.fillStyle='rgba(0,0,0,.93)'; x.beginPath(); x.arc(cx+o.sh[0]*R,cy-o.sh[1]*R,r,0,7); x.fill(); }
      if(inv.has(i+1)){ x.font='11.5px system-ui'; x.textAlign='center'; x.fillStyle='#111'; } } });
  order.forEach(i=>{ const o=S[i]; if(o.z<=0) drawMoon(x,o,i+1,cx,cy,R,inv); });
  // étiquettes des ombres
  S.forEach((o,i)=>{ if(o.sh){ label(x,t('ombre {0}',NAMES_DE[i+1]),cx+o.sh[0]*R,cy-o.sh[1]*R+(i%2?-10:18)/ZS,'#ffe9c9','11.5px system-ui'); } });
  zmEnd(x,w,h);
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='right'; x.fillText(t('N ↑   O →'),w-10,16); cmTag(x,w,h,ts);
}
function drawMoon(x,o,s,cx,cy,R,inv){
  const X=cx+o.x*R, Y=cy-o.y*R; if(Math.abs(o.x)>3.2&&(ZS>=1&&!(ZM.u||ZM.v))) return;
  const r=Math.max(2.5/ZS,RKM[s]/RJ*R);
  if(o.h) return; // caché derrière Jupiter
  satBody(x,X,Y,r,s,satLight(s,DRAW_TS));
  label(x,NAMES[s]+(o.e?' '+t('(éclipsé)'):''),X,Y-r-6/ZS,inv.has(s)?SCOL[s]:'#8f9bb8',(inv.has(s)?'bold ':'')+'12px system-ui');
}
function drawSystem(c,S,inv,H){
  const {x,w,h}=fitCanvas(c,H); x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const maxX=Math.max(...S.map(o=>Math.abs(o.x)))+1.5; const R=Math.min((w/2-10)/maxX, h/2/2.2); const cx=w/2, cy=h/2;
  jupiter(x,cx,cy,R);
  S.forEach((o,i)=>{ if(o.sh){ x.fillStyle='#000'; x.beginPath(); x.arc(cx+o.sh[0]*R,cy-o.sh[1]*R,Math.max(1.5,R*0.04),0,7); x.fill(); } });
  S.forEach((o,i)=>{ const s=i+1; if(o.h) return; const X=cx+o.x*R, Y=cy-o.y*R; const r=inv.has(s)?4:3;
    x.globalAlpha=o.e?0.25:1; x.fillStyle=SCOL[s]; x.beginPath(); x.arc(X,Y,r,0,7); x.fill(); x.globalAlpha=1;
    label(x,NAMES[s],X,Y+((i%2)?-10:18),inv.has(s)?SCOL[s]:'#7f8aa6',(inv.has(s)?'bold ':'')+'11.5px system-ui'); });
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='right'; x.fillText(t('O →'),w-8,14);
}
function drawTimeline(e,ts){
  if(WIDE) return drawTimelineW(e,ts);
  if(isJ(e)&&!e.objs){ const [a,b]=winOf(e); e.objs=TRL.filter(o=>o.t1<b&&o.t2>a).map(o=>({k:o.sh?'S':'T',s:o.s,t1:o.t1,t2:o.t2})); }
  const mut=e.mut||[];
  const nR=Math.max(1,e.objs.length+mut.length), {x,w,h}=fitCanvas(cv2,MHc?MHc.c2:Math.max(110,40+nR*26));
  const rh=MHc?Math.max(11,Math.min(26,(h-30)/nR)):26, bh=Math.min(14,rh-2), y0=MHc?5:14, fs=MHc&&rh<18?10.5:12;
  x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const [a,b]=winOf(e), pl=MHc?Math.min(150,w*0.36):150, pr=12;
  const X=t=>pl+(t-a)/(b-a)*(w-pl-pr);
  x.fillStyle=e.k==='TR'?'rgba(79,209,197,.14)':e.k==='GTR'?'rgba(224,122,95,.14)':'rgba(197,140,255,.16)'; x.fillRect(X(e.t1),4,X(e.t2)-X(e.t1),h-26);
  if(e.k==='GTR'){ x.fillStyle='rgba(224,122,95,.22)'; x.fillRect(X(e.tm-3600000),4,X(e.tm+3600000)-X(e.tm-3600000),h-26); }
  if(isJ(e)){ for(const [tt,lab] of (e.k==='JO'?[[e.tI,t('immersion')],[e.tE,t('émersion')]]:[[e.tD,t('disparition')],[e.tR,t('réapparition')]])){ if(!tt) continue; x.strokeStyle='#cfd8e3'; x.setLineDash([4,3]); x.beginPath(); x.moveTo(X(tt),4); x.lineTo(X(tt),h-22); x.stroke(); x.setLineDash([]); x.fillStyle='#d7e0ee'; x.font='bold 11px system-ui'; x.textAlign='center'; x.fillText(lab,X(tt),h-24); } }
  if(GRS.show){ const seen=new Set(); for(const q of [a,(a+b)/2,b]){ const tr=grsTransit(q), k=Math.round(tr/60000); if(tr<a||tr>b||seen.has(k)) continue; seen.add(k);
    x.strokeStyle='#e07a5f'; x.setLineDash([4,3]); x.beginPath(); x.moveTo(X(tr),4); x.lineTo(X(tr),h-22); x.stroke(); x.setLineDash([]);
    x.fillStyle='#ffb39c'; x.font='bold 11px system-ui'; x.textAlign='center'; x.fillText(t('GTR'),X(tr),h-24); } }
  e.objs.forEach((o,i)=>{ const y=y0+i*rh; x.fillStyle=o.k==='S'?'#2b2b2b':SCOL[o.s]; x.strokeStyle=SCOL[o.s];
    x.fillRect(X(Math.max(a,o.t1)),y,Math.max(2,X(Math.min(b,o.t2))-X(Math.max(a,o.t1))),bh); x.strokeRect(X(Math.max(a,o.t1)),y,Math.max(2,X(Math.min(b,o.t2))-X(Math.max(a,o.t1))),bh);
    x.fillStyle='#dfe6f7'; x.font=fs+'px system-ui'; x.textAlign='left'; x.fillText(dtObjTxt(o),6,y+bh-3); });
  mut.forEach((m,k)=>{ const y=y0+(e.objs.length+k)*rh, c=m.k==='OC'?'#5aa9ff':'#ffa24a';
    x.fillStyle=c; const xa=X(Math.max(a,m.t1)), xb=X(Math.min(b,m.t2)); x.fillRect(xa,y,Math.max(3,xb-xa),bh);
    x.fillStyle=c; x.font='bold '+fs+'px system-ui'; x.textAlign='left'; x.fillText((m.k==='OC'?t('Occ.'):t('Écl.'))+' '+NAMES[m.a]+' → '+NAMES[m.b],6,y+bh-3); });
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='center';
  const stepM = (b-a)/60000>200?60:30;
  for(let t=Math.ceil(a/(stepM*60000))*stepM*60000;t<=b;t+=stepM*60000) x.fillText(fTime(t),X(t),h-6);
  x.strokeStyle='#ffd27a'; x.beginPath(); x.moveTo(X(ts),2); x.lineTo(X(ts),h-20); x.stroke();
}

// pas des graduations horaires : au moins ~46 px entre deux étiquettes
function tickStep(spanMin,px){ for(const s of [5,10,15,30,60,120,180,240,360]) if(px/(spanMin/s)>=46) return s*60000; return 720*60000; }
function drawTimelineW(e,ts){
  const objs=WOBJS, mut=WMUT, nR=Math.max(1,objs.length+mut.length);
  const {x,w,h}=fitCanvas(cv2,MHc?MHc.c2:Math.max(120,48+nR*22));
  const rh=MHc?Math.max(10,Math.min(22,(h-32)/nR)):22, bh=Math.min(13,rh-2), y0=MHc?5:12, fs=rh<16?10:11.5;
  x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const [a,b]=WIDE, pl=MHc?Math.min(140,w*0.34):150, pr=12, X=q=>pl+(q-a)/(b-a)*(w-pl-pr); TLG={a,b,pl,pr,w};
  x.fillStyle='rgba(197,140,255,.10)'; x.fillRect(X(Math.max(a,e.t1)),2,Math.max(2,X(Math.min(b,e.t2))-X(Math.max(a,e.t1))),h-24);
  const marks=[]; const addTr=(trf,col,lab)=>{ for(let q=a-0.5*DAY;q<=b+0.5*DAY;q+=0.4*DAY){ const tr=trf(q); if(tr>=a&&tr<=b&&!marks.some(m=>m.lab===lab&&Math.abs(m.tr-tr)<3600000)) marks.push({tr,col,lab}); } };
  if(GRS.show) addTr(grsTransit,'#e07a5f',t('GTR'));
  for(const f of SPOTK){ const S=SPOTS[f]; if(S&&S.show) addTr(q=>spotTransit(f,q),f==='BA'?'#e8c39e':objCol(f),f==='BA'?'BA':(S.name||t('Objet'))); }
  for(const m of marks){ x.strokeStyle=m.col; x.setLineDash([4,3]); x.beginPath(); x.moveTo(X(m.tr),2); x.lineTo(X(m.tr),h-22); x.stroke(); x.setLineDash([]);
    x.fillStyle=m.col; x.font='bold 10.5px system-ui'; x.textAlign='center'; x.fillText(m.lab,X(m.tr),h-24); }
  for(const r of WJE){ for(const [tt,sym] of [[r[1],'▼'],[r[2],'▲']]){ if(!tt||tt<a||tt>b) continue; x.strokeStyle='#cfd8e3'; x.setLineDash([2,3]); x.beginPath(); x.moveTo(X(tt),2); x.lineTo(X(tt),h-22); x.stroke(); x.setLineDash([]);
    x.fillStyle='#d7e0ee'; x.font='bold 10.5px system-ui'; x.textAlign='center'; x.fillText(sym+' '+NAMES[r[0]],X(tt),12); } }
  objs.forEach((o,i)=>{ const y=y0+i*rh; x.fillStyle=o.k==='S'?'#2b2b2b':SCOL[o.s]; x.strokeStyle=SCOL[o.s];
    const xa=X(Math.max(a,o.t1)), xb=X(Math.min(b,o.t2)); x.fillRect(xa,y,Math.max(2,xb-xa),bh); x.strokeRect(xa,y,Math.max(2,xb-xa),bh);
    x.fillStyle='#dfe6f7'; x.font=fs+'px system-ui'; x.textAlign='left'; x.fillText(dtObjTxt(o),6,y+bh-2); });
  mut.forEach((m,k)=>{ const y=y0+(objs.length+k)*rh, c=m.k==='OC'?'#5aa9ff':'#ffa24a'; const xa=X(Math.max(a,m.t1)), xb=X(Math.min(b,m.t2));
    x.fillStyle=c; x.fillRect(xa,y,Math.max(3,xb-xa),bh); x.font='bold '+fs+'px system-ui'; x.textAlign='left'; x.fillText((m.k==='OC'?t('Occ.'):t('Écl.'))+' '+NAMES[m.a]+' → '+NAMES[m.b],6,y+bh-2); });
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='center';
  const stp=tickStep((b-a)/60000,w-pl-pr);
  for(let q=Math.ceil(a/stp)*stp;q<=b;q+=stp) x.fillText(fTime(q),X(q),h-6);
  x.strokeStyle='#ffd27a'; x.lineWidth=1.5; x.beginPath(); x.moveTo(X(ts),2); x.lineTo(X(ts),h-20); x.stroke(); x.lineWidth=1;
}
function moonsLow(ts){ const r=Math.PI/180, d=ts/86400000+2440587.5+69.184/86400-2451545.0;
  const V=172.74+0.00111588*d, M=357.529+0.9856003*d, N=20.020+0.0830853*d+0.329*Math.sin(V*r), J=66.115+0.9025179*d-0.329*Math.sin(V*r);
  const A=1.915*Math.sin(M*r)+0.020*Math.sin(2*M*r), B=5.555*Math.sin(N*r)+0.168*Math.sin(2*N*r), K=J+A-B;
  const R=1.00014-0.01671*Math.cos(M*r)-0.00014*Math.cos(2*M*r), rr=5.20872-0.25208*Math.cos(N*r)-0.00611*Math.cos(2*N*r);
  const D=Math.sqrt(rr*rr+R*R-2*rr*R*Math.cos(K*r)), psi=Math.asin(R/D*Math.sin(K*r))/r;
  const lam=34.35+0.083091*d+0.329*Math.sin(V*r)+B, DS=3.12*Math.sin((lam+42.8)*r);
  const DE=DS-2.22*Math.sin(psi*r)*Math.cos((lam+22)*r)-1.30*(rr-D)/D*Math.sin((lam-100.5)*r);
  const dd=d-D/173;
  let u1=163.8069+203.4058646*dd+psi-B, u2=358.4140+101.2916335*dd+psi-B, u3=5.7176+50.2345180*dd+psi-B, u4=224.8092+21.4879800*dd+psi-B;
  const G=331.18+50.310482*dd, H=87.45+21.569231*dd;
  const c1=0.473*Math.sin(2*(u1-u2)*r), c2=1.065*Math.sin(2*(u2-u3)*r), c3=0.165*Math.sin(G*r), c4=0.843*Math.sin(H*r);
  const r1=5.9057-0.0244*Math.cos(2*(u1-u2)*r), r2=9.3966-0.0882*Math.cos(2*(u2-u3)*r), r3=14.9883-0.0216*Math.cos(G*r), r4=26.3627-0.1939*Math.cos(H*r);
  const C=mcorrAt(ts), E5=(!C&&LTAB&&ts>LTAB.t0+DAY&&ts<LTAB.t0+LTAB.step*(LTAB.n-2))?e5Sat(ts):null;
  return [[u1+c1,r1],[u2+c2,r2],[u3+c3,r3],[u4+c4,r4]].map(([u,ra],i)=>{ let x=ra*Math.sin(u*r), y=-ra*Math.cos(u*r)*Math.sin(DE*r), z=-ra*Math.cos(u*r);
    if(C){ x+=C[2*i]; y+=C[2*i+1]; } else if(E5){ x=E5[i][0]; y=E5[i][1]; z=E5[i][2]; }
    return {x,y,z,e:0,h:(z>0 && x*x+(y*1.071374)**2<1)?1:0,sh:null}; });
}
// Correction de la théorie simplifiée par la théorie E5 complète (Lieske ; Meeus ch. 44, calculée hors ligne avec PyMeeus) :
// écarts x, y tabulés toutes les 3 h sur la saison (int16, 1e-4 rayon jovien), interpolés linéairement.
// Sans elle, les positions dériveraient jusqu'à ~7 min (Callisto) et 0,13 rayon jovien en latitude (inclinaison des orbites).
const MCORR=(()=>{ try{ const j=JSON.parse(document.getElementById('mcorr').textContent), bin=atob(j.b), u8=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u8[i]=bin.charCodeAt(i);
  return {t0:j.t0,step:j.step,n:j.n,a:new Int16Array(u8.buffer)}; }catch(_){ return null; } })();
function mcorrAt(ts){ const M=MCORR; if(!M) return null; const k=(ts-M.t0)/M.step; if(k<0||k>M.n-1) return null;
  const i=Math.min(M.n-2,Math.floor(k)), f=k-i, a=M.a, o=[]; for(let c=0;c<8;c++) o.push((a[i*8+c]*(1-f)+a[i*8+8+c]*f)*1e-4); return o; }

/* Positions des satellites galiléens : théorie E5 complète (Lieske ; Meeus, Astronomical Algorithms ch. 44, haute précision),
   traduite de PyMeeus (JupiterMoons). Soleil et Jupiter (géométriques, écliptique de la date) tirés des tables longues.
   Renvoie pour chaque satellite [X, Y, Z] en rayons équatoriaux de Jupiter (X vers l'ouest, Y vers le nord, Z > 0 : satellite plus loin que Jupiter). solar : vu du Soleil (pour les ombres). */
function e5Sat(ts,solar){ const JDE=ts/86400000+2440587.5+69.184/86400;
  const dS=(ts-LTAB.t0)/86400000; let O=ltI('sO',ts)*RD, beta=ltI('sB',ts)*RD, R=solar?0:ltI('sR',ts);
  let DELTA=5, x=0,y=0,z=0,tau=0;
  for(let it=0;it<6;it++){ tau=0.0057755183*DELTA; const q=ts-tau*86400000, l=ltI('jl',q)*RD, b=ltI('jb',q)*RD, r=ltI('jr',q);
    x=r*Math.cos(b)*Math.cos(l)+R*Math.cos(O); y=r*Math.cos(b)*Math.sin(l)+R*Math.sin(O); z=r*Math.sin(b)+R*Math.sin(beta); DELTA=Math.sqrt(x*x+y*y+z*z); }
let lambda_0 = Math.atan2(y, x);
let beta_0 = Math.atan(z / Math.sqrt((x*x) + (y*y)));
let t = JDE - 2443000.5 - tau;
let l_1 = 106.07719 + 203.48895579 * t;
let l_2 = 175.73161 + 101.374724735 * t;
let l_3 = 120.55883 + 50.317609207 * t;
let l_4 = 84.44459 + 21.571071177 * t;
let pi_1 = 97.0881 + 0.16138586 * t;
let pi_2 = 154.8663 + 0.04726307 * t;
let pi_3 = 188.184 + 0.00712734 * t;
let pi_4 = 335.2868 + 0.00184 * t;
let omega_1 = 312.3346 - 0.13279386 * t;
let omega_2 = 100.4411 - 0.03263064 * t;
let omega_3 = 119.1942 - 0.00717703 * t;
let omega_4 = 322.6186 - 0.00175934 * t;
let GAMMA = 0.33033 * Math.sin(RD*(163.679 + 0.0010512 * t)) + 0.03439 * Math.sin(RD*(34.486 - 0.0161731 * t));
let PHI_lambda = 199.6766 + 0.1737919 * t;
let psi = 316.5182 - 2.08e-06 * t;
let G = 30.23756 + 0.0830925701 * t + GAMMA;
let G_ = 31.97853 + 0.0334597339 * t;
let PI = 13.469942;
let sum1 = 0;
sum1 += 0.47259 * Math.sin(2 * RD * (l_1 - l_2));
sum1 -= 0.03478 * Math.sin(RD*(pi_3 - pi_4));
sum1 += 0.01081 * Math.sin(RD*(l_2 - 2 * l_3 + pi_3));
sum1 += 0.00738 * Math.sin(RD*(PHI_lambda));
sum1 += 0.00713 * Math.sin(RD*(l_2 - 2 * l_3 + pi_2));
sum1 -= 0.00674 * Math.sin(RD*(pi_1 + pi_3 - 2 * PI - 2 * G));
sum1 += 0.00666 * Math.sin(RD*(l_2 - 2 * l_3 + pi_4));
sum1 += 0.00445 * Math.sin(RD*(l_1 - pi_3));
sum1 -= 0.00354 * Math.sin(RD*(l_1 - l_2));
sum1 -= 0.00317 * Math.sin(RD*(2 * psi - 2 * PI));
sum1 += 0.00265 * Math.sin(RD*(l_1 - pi_4));
sum1 -= 0.00186 * Math.sin(RD*(G));
sum1 += 0.00162 * Math.sin(RD*(pi_2 - pi_3));
sum1 += 0.00158 * Math.sin(RD*(4 * (l_1 - l_2)));
sum1 -= 0.00155 * Math.sin(RD*(l_1 - l_3));
sum1 -= 0.00138 * Math.sin(RD*(psi + omega_3 - 2 * PI - 2 * G));
sum1 -= 0.00115 * Math.sin(RD*(2 * (l_1 - 2 * l_2 + omega_2)));
sum1 += 0.00089 * Math.sin(RD*(pi_2 - pi_4));
sum1 += 0.00085 * Math.sin(RD*(l_1 + pi_3 - 2 * PI - 2 * G));
sum1 += 0.00083 * Math.sin(RD*(omega_2 - omega_3));
sum1 += 0.00053 * Math.sin(RD*(psi - omega_2));
let sum2 = 0;
sum2 += 1.06476 * Math.sin(RD*(2 * (l_2 - l_3)));
sum2 += 0.04256 * Math.sin(RD*(l_1 - 2 * l_2 + pi_3));
sum2 += 0.03581 * Math.sin(RD*(l_2 - pi_3));
sum2 += 0.02395 * Math.sin(RD*(l_1 - 2 * l_2 + pi_4));
sum2 += 0.01984 * Math.sin(RD*(l_2 - pi_4));
sum2 -= 0.01778 * Math.sin(RD*(PHI_lambda));
sum2 += 0.01654 * Math.sin(RD*(l_2 - pi_2));
sum2 += 0.01334 * Math.sin(RD*(l_2 - 2 * l_3 + pi_2));
sum2 += 0.01294 * Math.sin(RD*(pi_3 - pi_4));
sum2 -= 0.01142 * Math.sin(RD*(l_2 - l_3));
sum2 -= 0.01057 * Math.sin(RD*(G));
sum2 -= 0.00775 * Math.sin(RD*(2 * (psi - PI)));
sum2 += 0.00524 * Math.sin(RD*(2 * (l_1 - l_2)));
sum2 -= 0.0046 * Math.sin(RD*(l_1 - l_3));
sum2 += 0.00316 * Math.sin(RD*(psi - 2 * G + omega_3 - 2 * PI));
sum2 -= 0.00203 * Math.sin(RD*(pi_1 + pi_3 - 2 * PI - 2 * G));
sum2 += 0.00146 * Math.sin(RD*(psi - omega_3));
sum2 -= 0.00145 * Math.sin(RD*(2 * G));
sum2 += 0.00125 * Math.sin(RD*(psi - omega_4));
sum2 -= 0.00115 * Math.sin(RD*(l_1 - 2 * l_3 + pi_3));
sum2 -= 0.00094 * Math.sin(RD*(2 * (l_2 - omega_2)));
sum2 += 0.00086 * Math.sin(RD*(2 * (l_1 - 2 * l_2 + omega_2)));
sum2 -= 0.00086 * Math.sin(RD*(5 * G_ - 2 * G + 52.225));
sum2 -= 0.00078 * Math.sin(RD*(l_2 - l_4));
sum2 -= 0.00064 * Math.sin(RD*(3 * l_3 - 7 * l_4 + 4 * pi_4));
sum2 += 0.00064 * Math.sin(RD*(pi_1 - pi_4));
sum2 -= 0.00063 * Math.sin(RD*(l_1 - 2 * l_3 + pi_4));
sum2 += 0.00058 * Math.sin(RD*(omega_3 - omega_4));
sum2 += 0.00056 * Math.sin(RD*(2 * (psi - PI - G)));
sum2 += 0.00056 * Math.sin(RD*(2 * (l_2 - l_4)));
sum2 += 0.00055 * Math.sin(RD*(2 * (l_1 - l_3)));
sum2 += 0.00052 * Math.sin(RD*(3 * l_3 - 7 * l_4 + pi_3 + 3 * pi_4));
sum2 -= 0.00043 * Math.sin(RD*(l_1 - pi_3));
sum2 += 0.00041 * Math.sin(RD*(5 * (l_2 - l_3)));
sum2 += 0.00041 * Math.sin(RD*(pi_4 - PI));
sum2 += 0.00032 * Math.sin(RD*(omega_2 - omega_3));
sum2 += 0.00032 * Math.sin(RD*(2 * (l_3 - G - PI)));
let sum3 = 0;
sum3 += 0.1649 * Math.sin(RD*(l_3 - pi_3));
sum3 += 0.09081 * Math.sin(RD*(l_3 - pi_4));
sum3 -= 0.06907 * Math.sin(RD*(l_2 - l_3));
sum3 += 0.03784 * Math.sin(RD*(pi_3 - pi_4));
sum3 += 0.01846 * Math.sin(RD*(2 * (l_3 - l_4)));
sum3 -= 0.0134 * Math.sin(RD*(G));
sum3 -= 0.01014 * Math.sin(RD*(2 * (psi - PI)));
sum3 += 0.00704 * Math.sin(RD*(l_2 - 2 * l_3 + pi_3));
sum3 -= 0.0062 * Math.sin(RD*(l_2 - 2 * l_3 + pi_2));
sum3 -= 0.00541 * Math.sin(RD*(l_3 - l_4));
sum3 += 0.00381 * Math.sin(RD*(l_2 - 2 * l_3 + pi_4));
sum3 += 0.00235 * Math.sin(RD*(psi - omega_3));
sum3 += 0.00198 * Math.sin(RD*(psi - omega_4));
sum3 += 0.00176 * Math.sin(RD*(PHI_lambda));
sum3 += 0.0013 * Math.sin(RD*(3 * (l_3 - l_4)));
sum3 += 0.00125 * Math.sin(RD*(l_1 - l_3));
sum3 -= 0.00119 * Math.sin(RD*(5 * G_ - 2 * G + 52.225));
sum3 += 0.00109 * Math.sin(RD*(l_1 - l_2));
sum3 -= 0.001 * Math.sin(RD*(3 * l_3 - 7 * l_4 + 4 * pi_4));
sum3 += 0.00091 * Math.sin(RD*(omega_3 - omega_4));
sum3 += 0.0008 * Math.sin(RD*(3 * l_3 - 7 * l_4 + pi_3 + 3 * pi_4));
sum3 -= 0.00075 * Math.sin(RD*(2 * l_2 - 3 * l_3 + pi_3));
sum3 += 0.00072 * Math.sin(RD*(pi_1 + pi_3 - 2 * PI - 2 * G));
sum3 += 0.00069 * Math.sin(RD*(pi_4 - PI));
sum3 -= 0.00058 * Math.sin(RD*(2 * l_3 - 3 * l_4 + pi_4));
sum3 -= 0.00057 * Math.sin(RD*(l_3 - 2 * l_4 + pi_4));
sum3 += 0.00056 * Math.sin(RD*(l_3 + pi_3 - 2 * PI - 2 * G));
sum3 -= 0.00052 * Math.sin(RD*(l_2 - 2 * l_3 + pi_1));
sum3 -= 0.0005 * Math.sin(RD*(pi_2 - pi_3));
sum3 += 0.00048 * Math.sin(RD*(l_3 - 2 * l_4 + pi_3));
sum3 -= 0.00045 * Math.sin(RD*(2 * l_2 - 3 * l_3 + pi_4));
sum3 -= 0.00041 * Math.sin(RD*(pi_2 - pi_4));
sum3 -= 0.00038 * Math.sin(RD*(2 * G));
sum3 -= 0.00037 * Math.sin(RD*(pi_3 - pi_4 + omega_3 - omega_4));
sum3 -= 0.00032 * Math.sin(RD*(3 * l_3 - 7 * l_4 + 2 * pi_3 + 2 * pi_4));
sum3 += 0.0003 * Math.sin(RD*(4 * (l_3 - l_4)));
sum3 += 0.00029 * Math.sin(RD*(l_3 + pi_4 - 2 * PI - 2 * G));
sum3 -= 0.00028 * Math.sin(RD*(omega_3 + psi - 2 * PI - 2 * G));
sum3 += 0.00026 * Math.sin(RD*(l_3 - PI - G));
sum3 += 0.00024 * Math.sin(RD*(l_2 - 3 * l_3 + 2 * l_4));
sum3 += 0.00021 * Math.sin(RD*(2 * (l_3 - PI - G)));
sum3 -= 0.00021 * Math.sin(RD*(l_3 - pi_2));
sum3 += 0.00017 * Math.sin(RD*(2 * (l_3 - pi_3)));
let sum4 = 0;
sum4 += 0.84287 * Math.sin(RD*(l_4 - pi_4));
sum4 += 0.03431 * Math.sin(RD*(pi_4 - pi_3));
sum4 -= 0.03305 * Math.sin(RD*(2 * (psi - PI)));
sum4 -= 0.03211 * Math.sin(RD*(G));
sum4 -= 0.01862 * Math.sin(RD*(l_4 - pi_3));
sum4 += 0.01186 * Math.sin(RD*(psi - omega_4));
sum4 += 0.00623 * Math.sin(RD*(l_4 + pi_4 - 2 * G - 2 * PI));
sum4 += 0.00387 * Math.sin(RD*(2 * (l_4 - pi_4)));
sum4 -= 0.00284 * Math.sin(RD*(5 * G_ - 2 * G + 52.225));
sum4 -= 0.00234 * Math.sin(RD*(2 * (psi - pi_4)));
sum4 -= 0.00223 * Math.sin(RD*(l_3 - l_4));
sum4 -= 0.00208 * Math.sin(RD*(l_4 - PI));
sum4 += 0.00178 * Math.sin(RD*(psi + omega_4 - 2 * pi_4));
sum4 += 0.00134 * Math.sin(RD*(pi_4 - PI));
sum4 += 0.00125 * Math.sin(RD*(2 * (l_4 - G - PI)));
sum4 -= 0.00117 * Math.sin(RD*(2 * G));
sum4 -= 0.00112 * Math.sin(RD*(2 * (l_3 - l_4)));
sum4 += 0.00107 * Math.sin(RD*(3 * l_3 - 7 * l_4 + 4 * pi_4));
sum4 += 0.00102 * Math.sin(RD*(l_4 - G - PI));
sum4 += 0.00096 * Math.sin(RD*(2 * l_4 - psi - omega_4));
sum4 += 0.00087 * Math.sin(RD*(2 * (psi - omega_4)));
sum4 -= 0.00085 * Math.sin(RD*(3 * l_3 - 7 * l_4 + pi_3 + 3 * pi_4));
sum4 += 0.00085 * Math.sin(RD*(l_3 - 2 * l_4 + pi_4));
sum4 -= 0.00081 * Math.sin(RD*(2 * (l_4 - psi)));
sum4 += 0.00071 * Math.sin(RD*(l_4 + pi_4 - 2 * PI - 3 * G));
sum4 += 0.00061 * Math.sin(RD*(l_1 - l_4));
sum4 -= 0.00056 * Math.sin(RD*(psi - omega_3));
sum4 -= 0.00054 * Math.sin(RD*(l_3 - 2 * l_4 + pi_3));
sum4 += 0.00051 * Math.sin(RD*(l_2 - l_4));
sum4 += 0.00042 * Math.sin(RD*(2 * (psi - G - PI)));
sum4 += 0.00039 * Math.sin(RD*(2 * (pi_4 - omega_4)));
sum4 += 0.00036 * Math.sin(RD*(psi + PI - pi_4 - omega_4));
sum4 += 0.00035 * Math.sin(RD*(2 * G_ - G + 188.37));
sum4 -= 0.00035 * Math.sin(RD*(l_4 - pi_4 + 2 * PI - 2 * psi));
sum4 -= 0.00032 * Math.sin(RD*(l_4 + pi_4 - 2 * PI - G));
sum4 += 0.0003 * Math.sin(RD*(2 * G_ - 2 * G + 149.15));
sum4 += 0.00029 * Math.sin(RD*(3 * l_3 - 7 * l_4 + 2 * pi_3 + 2 * pi_4));
sum4 += 0.00028 * Math.sin(RD*(l_4 - pi_4 + 2 * psi - 2 * PI));
sum4 -= 0.00028 * Math.sin(RD*(2 * (l_4 - omega_4)));
sum4 -= 0.00027 * Math.sin(RD*(pi_3 - pi_4 + omega_3 - omega_4));
sum4 -= 0.00026 * Math.sin(RD*(5 * G_ - 3 * G + 188.37));
sum4 += 0.00025 * Math.sin(RD*(omega_4 - omega_3));
sum4 -= 0.00025 * Math.sin(RD*(l_2 - 3 * l_3 + 2 * l_4));
sum4 -= 0.00023 * Math.sin(RD*(3 * (l_3 - l_4)));
sum4 += 0.00021 * Math.sin(RD*(2 * l_4 - 2 * PI - 3 * G));
sum4 -= 0.00021 * Math.sin(RD*(2 * l_3 - 3 * l_4 + pi_4));
sum4 += 0.00019 * Math.sin(RD*(l_4 - pi_4 - G));
sum4 -= 0.00019 * Math.sin(RD*(2 * l_4 - pi_3 - pi_4));
sum4 -= 0.00018 * Math.sin(RD*(l_4 - pi_4 + G));
sum4 -= 0.00016 * Math.sin(RD*(l_4 + pi_3 - 2 * PI - 2 * G));
let L1 = l_1 + sum1;
let L2 = l_2 + sum2;
let L3 = l_3 + sum3;
let L4 = l_4 + sum4;
let tan_B1 = +0.0006393 * Math.sin(RD*(L1 - omega_1)) + 0.0001825 * Math.sin(RD*(L1 - omega_2)) + 3.29e-05 * Math.sin(RD*(L1 - omega_3)) - 3.11e-05 * Math.sin(RD*(L1 - psi)) + 9.3e-06 * Math.sin(RD*(L1 - omega_4)) + 7.5e-06 * Math.sin(RD*(3 * L1 - 4 * l_2 - 1.9927 * sum1 + omega_2)) + 4.6e-06 * Math.sin(RD*(L1 + psi - 2 * PI - 2 * G));
let tan_B2 = +0.0081004 * Math.sin(RD*(L2 - omega_2)) + 0.0004512 * Math.sin(RD*(L2 - omega_3)) - 0.0003284 * Math.sin(RD*(L2 - psi)) + 0.000116 * Math.sin(RD*(L2 - omega_4)) + 2.72e-05 * Math.sin(RD*(l_1 - 2 * l_3 + 1.0146 * sum2 + omega_2)) - 1.44e-05 * Math.sin(RD*(L2 - omega_1)) + 1.43e-05 * Math.sin(RD*(L2 + psi - 2 * PI - 2 * G)) + 3.5e-06 * Math.sin(RD*(L2 - psi + G)) - 2.8e-06 * Math.sin(RD*(l_1 - 2 * l_3 + 1.0146 * sum2 + omega_3));
let tan_B3 = +0.0032402 * Math.sin(RD*(L3 - omega_3)) - 0.0016911 * Math.sin(RD*(L3 - psi)) + 0.0006847 * Math.sin(RD*(L3 - omega_4)) - 0.0002797 * Math.sin(RD*(L3 - omega_2)) + 3.21e-05 * Math.sin(RD*(L3 + psi - 2 * PI - 2 * G)) + 5.1e-06 * Math.sin(RD*(L3 - psi + G)) - 4.5e-06 * Math.sin(RD*(L3 - psi - G)) - 4.5e-06 * Math.sin(RD*(L3 + psi - 2 * PI)) + 3.7e-06 * Math.sin(RD*(L3 + psi - 2 * PI - 3 * G)) + 3e-06 * Math.sin(RD*(2 * l_2 - 3 * L3 + 4.03 * sum3 + omega_2)) - 2.1e-06 * Math.sin(RD*(2 * l_2 - 3 * L3 + 4.03 * sum3 + omega_3));
let tan_B4 = -0.0076579 * Math.sin(RD*(L4 - psi)) + 0.0044134 * Math.sin(RD*(L4 - omega_4)) - 0.0005112 * Math.sin(RD*(L4 - omega_3)) + 7.73e-05 * Math.sin(RD*(L4 + psi - 2 * PI - 2 * G)) + 1.04e-05 * Math.sin(RD*(L4 - psi + G)) - 1.02e-05 * Math.sin(RD*(L4 - psi - G)) + 8.8e-06 * Math.sin(RD*(L4 + psi - 2 * PI - 3 * G)) - 3.8e-06 * Math.sin(RD*(L4 + psi - 2 * PI - G));
let B_1_rad = Math.atan(tan_B1);
let B_2_rad = Math.atan(tan_B2);
let B_3_rad = Math.atan(tan_B3);
let B_4_rad = Math.atan(tan_B4);
let sum_r_1 = -0.0041339 * Math.cos(RD*(2 * (l_1 - l_2)));
sum_r_1 -= 3.87e-05 * Math.cos(RD*(l_1 - pi_3));
sum_r_1 -= 2.14e-05 * Math.cos(RD*(l_1 - pi_4));
sum_r_1 += 1.7e-05 * Math.cos(RD*(l_1 - l_2));
sum_r_1 -= 1.31e-05 * Math.cos(RD*(4 * (l_1 - l_2)));
sum_r_1 += 1.06e-05 * Math.cos(RD*(l_1 - l_3));
sum_r_1 -= 6.6e-06 * Math.cos(RD*(l_1 + pi_3 - 2 * PI - 2 * G));
let sum_r_2 = +0.0093848 * Math.cos(RD*(l_1 - l_2));
sum_r_2 -= 0.0003116 * Math.cos(RD*(l_2 - pi_3));
sum_r_2 -= 0.0001744 * Math.cos(RD*(l_2 - pi_4));
sum_r_2 -= 0.0001442 * Math.cos(RD*(l_2 - pi_2));
sum_r_2 += 5.53e-05 * Math.cos(RD*(l_2 - l_3));
sum_r_2 += 5.23e-05 * Math.cos(RD*(l_1 - l_3));
sum_r_2 -= 2.9e-05 * Math.cos(RD*(2 * (l_1 - l_2)));
sum_r_2 += 1.64e-05 * Math.cos(RD*(2 * (l_2 - omega_2)));
sum_r_2 += 1.07e-05 * Math.cos(RD*(l_1 - 2 * l_3 + pi_3));
sum_r_2 -= 1.02e-05 * Math.cos(RD*(l_2 - pi_1));
sum_r_2 -= 9.1e-06 * Math.cos(RD*(2 * (l_1 - l_3)));
let sum_r_3 = -0.0014388 * Math.cos(RD*(l_3 - pi_3));
sum_r_3 -= 0.0007919 * Math.cos(RD*(l_3 - pi_4));
sum_r_3 += 0.0006342 * Math.cos(RD*(l_2 - l_3));
sum_r_3 -= 0.0001761 * Math.cos(RD*(2 * (l_3 - l_4)));
sum_r_3 += 2.94e-05 * Math.cos(RD*(l_3 - l_4));
sum_r_3 -= 1.56e-05 * Math.cos(RD*(3 * (l_3 - l_4)));
sum_r_3 += 1.56e-05 * Math.cos(RD*(l_1 - l_3));
sum_r_3 -= 1.53e-05 * Math.cos(RD*(l_1 - l_2));
sum_r_3 += 7e-06 * Math.cos(RD*(2 * l_2 - 3 * l_3 + pi_3));
sum_r_3 -= 5.1e-06 * Math.cos(RD*(l_3 + pi_3 - 2 * PI - 2 * G));
let sum_r_4 = -0.0073546 * Math.cos(RD*(l_4 - pi_4));
sum_r_4 += 0.0001621 * Math.cos(RD*(l_4 - pi_3));
sum_r_4 += 9.74e-05 * Math.cos(RD*(l_3 - l_4));
sum_r_4 -= 5.43e-05 * Math.cos(RD*(l_4 + pi_4 - 2 * PI - 2 * G));
sum_r_4 -= 2.71e-05 * Math.cos(RD*(2 * (l_4 - pi_4)));
sum_r_4 += 1.82e-05 * Math.cos(RD*(l_4 - PI));
sum_r_4 += 1.77e-05 * Math.cos(RD*(2 * (l_3 - l_4)));
sum_r_4 -= 1.67e-05 * Math.cos(RD*(2 * l_4 - psi - omega_4));
sum_r_4 += 1.67e-05 * Math.cos(RD*(psi - omega_4));
sum_r_4 -= 1.55e-05 * Math.cos(RD*(2 * (l_4 - PI - G)));
sum_r_4 += 1.42e-05 * Math.cos(RD*(2 * (l_4 - psi)));
sum_r_4 += 1.05e-05 * Math.cos(RD*(l_1 - l_4));
sum_r_4 += 9.2e-06 * Math.cos(RD*(l_2 - l_4));
sum_r_4 -= 8.9e-06 * Math.cos(RD*(l_4 - PI - G));
sum_r_4 -= 6.2e-06 * Math.cos(RD*(l_4 + pi_4 - 2 * PI - 3 * G));
sum_r_4 += 4.8e-06 * Math.cos(RD*(2 * (l_4 - omega_4)));
let a1 = 5.90569;
let a2 = 9.39657;
let a3 = 14.98832;
let a4 = 26.36273;
let R_1 = a1 * (1 + sum_r_1);
let R_2 = a2 * (1 + sum_r_2);
let R_3 = a3 * (1 + sum_r_3);
let R_4 = a4 * (1 + sum_r_4);
let T_0 = (JDE - 2433282.423) / 36525;
let P = 1.3966626 * T_0 + 0.0003088 * (T_0*T_0);
let L1_corrected = L1 + P;
let L2_corrected = L2 + P;
let L3_corrected = L3 + P;
let L4_corrected = L4 + P;
let psi_corrected = psi + P;
let X_1 = R_1 * Math.cos(RD*(L1_corrected - psi_corrected)) * Math.cos(B_1_rad);
let Y_1 = R_1 * Math.sin(RD*(L1_corrected - psi_corrected)) * Math.cos(B_1_rad);
let Z_1 = R_1 * Math.sin(B_1_rad);
let X_2 = R_2 * Math.cos(RD*(L2_corrected - psi_corrected)) * Math.cos(B_2_rad);
let Y_2 = R_2 * Math.sin(RD*(L2_corrected - psi_corrected)) * Math.cos(B_2_rad);
let Z_2 = R_2 * Math.sin(B_2_rad);
let X_3 = R_3 * Math.cos(RD*(L3_corrected - psi_corrected)) * Math.cos(B_3_rad);
let Y_3 = R_3 * Math.sin(RD*(L3_corrected - psi_corrected)) * Math.cos(B_3_rad);
let Z_3 = R_3 * Math.sin(B_3_rad);
let X_4 = R_4 * Math.cos(RD*(L4_corrected - psi_corrected)) * Math.cos(B_4_rad);
let Y_4 = R_4 * Math.sin(RD*(L4_corrected - psi_corrected)) * Math.cos(B_4_rad);
let Z_4 = R_4 * Math.sin(B_4_rad);
  const JC=(JDE-tau-2451545)/36525, OM=100.464407+1.0209774*JC+0.00040315*JC*JC+4.04e-07*JC*JC*JC, inc=1.303267-0.0054965*JC+4.66e-06*JC*JC-2e-09*JC*JC*JC;
  const T19=(JDE-2415020.5)/36525, Inc=(3.120262+0.0006*T19)*RD, PHI=(psi_corrected-OM)*RD, ii=inc*RD, Om=OM*RD;
  const rot=(X,Y,Z)=>{ const A1=X, B1=Y*Math.cos(Inc)-Z*Math.sin(Inc), C1=Y*Math.sin(Inc)+Z*Math.cos(Inc);
    const A2=A1*Math.cos(PHI)-B1*Math.sin(PHI), B2=A1*Math.sin(PHI)+B1*Math.cos(PHI), C2=C1;
    const B3=B2*Math.cos(ii)-C2*Math.sin(ii), C3=B2*Math.sin(ii)+C2*Math.cos(ii);
    const A4=A2*Math.cos(Om)-B3*Math.sin(Om), B4=A2*Math.sin(Om)+B3*Math.cos(Om), C4=C3;
    const A5=A4*Math.sin(lambda_0)-B4*Math.cos(lambda_0), B5=A4*Math.cos(lambda_0)+B4*Math.sin(lambda_0), C5=C4;
    return [A5, C5*Math.sin(beta_0)+B5*Math.cos(beta_0), C5*Math.cos(beta_0)-B5*Math.sin(beta_0)]; };
  const d5=rot(0,0,1), Dd=Math.atan2(d5[0],d5[2]), K=[17295,21819,27558,36548], RR=[R_1,R_2,R_3,R_4];
  return [[X_1,Y_1,Z_1],[X_2,Y_2,Z_2],[X_3,Y_3,Z_3],[X_4,Y_4,Z_4]].map((p,k)=>{ const a=rot(p[0],p[1],p[2]); let X=a[0]*Math.cos(Dd)-a[2]*Math.sin(Dd), Y=a[0]*Math.sin(Dd)+a[2]*Math.cos(Dd), Z=a[1];
    X+=Math.abs(Z)/K[k]*Math.sqrt(Math.max(0,1-(X/RR[k])**2)); const W=DELTA/(DELTA+Z/2095); return [X*W,Y*W,Z]; }); }

/* Nuits hors de la saison 2026-2027 : transits, ombres et éclipses par Jupiter calculés dans la page (théorie E5), Tache Rouge et ovale BA */
var GEN={A:null,tr:[],je:[],ev:[]};
/* lignes d’éclipses (D.je / D.jed, en parallèle) et transits (TRL) ajoutés pour une nuit ou une saison hors de la saison intégrée :
   sans doublon (la même éclipse peut venir de « Jupiter cette nuit » et du calendrier), avec un compteur d’usages */
const JEX=new Map(), TRX=new Map();
function jeAdd(s,tD,tR,dd){ const k=s+'|'+tD+'|'+tR; let o=JEX.get(k); if(o){ o.n++; return o.row; } const row=[s,tD,tR]; D.je.push(row); (D.jed=D.jed||[])[D.je.length-1]=dd; JEX.set(k,{row,n:1}); try{ JEW.clear(); }catch(_){} return row; }
function jeDel(row){ const k=row[0]+'|'+row[1]+'|'+row[2], o=JEX.get(k); if(!o||--o.n>0) return; JEX.delete(k); const i=D.je.indexOf(row); if(i>=0){ D.je.splice(i,1); if(D.jed) D.jed.splice(i,1); } try{ JEW.clear(); }catch(_){} }
function trlAdd(e){ const k=e.sh+'|'+e.s+'|'+Math.round(e.t1/1000); let o=TRX.get(k); if(o){ o.n++; return o.e; } TRL.push(e); TRX.set(k,{e,n:1}); return e; }
/* Transits multiples des autres saisons, déduits des transits de l’IMCCE : épisode où au moins deux objets (satellites ou ombres) d’au moins
   deux satellites différents sont devant le disque en même temps (même règle que la saison intégrée) ; un épisode = tous les objets qui s’y chevauchent. */
function dtFromTR(TR,mk){ const iv=TR.filter(e=>e.k==='TR'), ev=[]; iv.forEach((e,i)=>{ ev.push([e.t1,1,i],[e.t2,-1,i]); }); ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const act=new Set(), out=[]; let cur=null;
  for(const [ts,d,i] of ev){ if(d>0) act.add(i); else act.delete(i); const sats=new Set([...act].map(j=>iv[j].s)), ok=act.size>=2&&sats.size>=2;
    if(ok&&!cur) cur={t1:ts,set:new Set(act)}; else if(ok) act.forEach(j=>cur.set.add(j)); else if(!ok&&cur){ cur.t2=ts; if(cur.t2-cur.t1>=120000) out.push(cur); cur=null; } }
  const L=[]; for(const c of out){ const O=[...c.set].map(j=>iv[j]).sort((a,b)=>a.t1-b.t1), objs=O.map(o=>({k:o.sh?'S':'T',s:o.s,t1:o.t1,t2:o.t2,f1:o.f1,f2:o.f2}));
    const e=mk({k:'DT',t1:c.t1,t2:c.t2,tm:(c.t1+c.t2)/2,dur:(c.t2-c.t1)/60000,rj:O[0].rj,objs,src:'IMCCE',srcd:O[0].srcd});
    const near=(k,t)=>objs.filter(o=>o[k]!=null).sort((p,q)=>Math.abs(p[k]-t)-Math.abs(q[k]-t))[0], A=near('t1',e.t1), B=near('t2',e.t2);
    if(A&&A.f1!=null) e.f1=e.t1-(A.t1-A.f1); if(B&&B.f2!=null) e.f2=e.t2-(B.t2-B.f2); L.push(e); }
  buildCats(L); L.forEach(e=>{ e.cat=(e.cats&&e.cats[0])||'satellites'; }); splitDT(L); return L; }
function trlDel(e){ const k=e.sh+'|'+e.s+'|'+Math.round(e.t1/1000), o=TRX.get(k); if(!o||--o.n>0) return; TRX.delete(k); const i=TRL.indexOf(o.e); if(i>=0) TRL.splice(i,1); }
/* ombres et éclipses vues de la Terre : position du satellite au moment où la lumière part de Jupiter (temps de lumière Jupiter–Terre au lieu de Jupiter–Soleil) */
const SHDT=q=>0.0057755183*(ltI('jr',q)-jDistAU(q))*DAY;
/* Autres saisons (2016-2035) : un fichier par saison, saisons/jupiter-AAAA-AAAA.json, avec les heures de l’IMCCE (premier contact et durée
   des transits, ombres et éclipses par Jupiter ; instants stockés au centre du satellite, comme dans les données de la saison intégrée).
   Chargé à la demande quand on va sur cette saison ; en attendant (ou hors ligne), calcul de la page (théorie E5). */
const SEASF={}, SEASQ={};
/* tous les phénomènes mutuels connus avec leur géométrie (campagne intégrée + saisons chargées) : pour l'animation, recalée sur les heures IMCCE */
let MUX=null; function mutAll(){ if(!MUX){ MUX=EV0.filter(e=>e.k==='OC'||e.k==='EC'); for(const k in SEASF){ const F=SEASF[k]; for(const m of (F&&F.mev||[])) MUX.push(m); } } return MUX; }
function mutCov(ts){ try{ const F=SEASF[seasonOf('jupiter',ts)]; return !!(F&&F.mev&&F.mev.length); }catch(_){ return false; } }
function seasLoad(lab){ if(SEASF[lab]) return Promise.resolve(SEASF[lab]); if(SEASQ[lab]) return SEASQ[lab];
  return SEASQ[lab]=fetch('saisons/jupiter-'+lab+'.json').then(r=>r.ok?r.json():null).then(o=>{ if(!o) return; SEASF[lab]=o; GEN.A=null; MUX=null; OCL=null;
    try{ if(typeof JN!=='undefined'&&JN.A!=null) jnSet(JN.A,true); }catch(e){ console.error(e); }
    try{ if(typeof calSeasLoaded==='function') calSeasLoaded(lab); }catch(e){ console.error(e); } return o; }).catch(()=>{ delete SEASQ[lab]; return null; }); }
function seasOfNight(A){ const lab=seasonOf('jupiter',A+DAY/2); return {lab,F:SEASF[lab]||null}; }
function jnGen(A){ if(GEN.A===A) return;
  for(const o of GEN.tr) trlDel(o); for(const r of GEN.je) jeDel(r); try{ JEW.clear(); }catch(_){}
  GEN.A=A; GEN.tr=[]; GEN.je=[]; GEN.ev=[]; GEN.src=null; if(A==null||pevSeason(A+DAY/2)||!LTAB) return;
  { const {lab,F}=seasOfNight(A); if(!F) seasLoad(lab); else { GEN.src='imcce'; const q=x=>x==null?null:F.T0+x*100, rj=98.47/jDistAU(A+DAY/2), sd=t('IMCCE (phénomènes des satellites)');
      for(const r of F.tr){ const sh=r[0], s=r[1], t1=q(r[2]), t2=q(r[3]); if(t2<A||t1>A+DAY) continue; const tm=(t1+t2)/2, P=sh?e5Sat(tm+SHDT(tm),1)[s-1]:e5Sat(tm)[s-1];
        const e=setFC({id:'g'+GEN.ev.length,k:'TR',sh,s,t1,t2,tm,y:P[1],rj,dur:(t2-t1)/60000,src:'IMCCE',srcd:sd,e5:null,gen:1},r[4],r[5]); GEN.tr.push(trlAdd(e)); GEN.ev.push(e); }
      for(const r of F.je){ const s=r[0], tD=q(r[1]), tR=q(r[2]), t1=tD??tR, t2=tR??tD; if(t2<A-6*3600000||t1>A+DAY) continue;
        GEN.je.push(jeAdd(s,tD,tR,[r[3],r[4]]));
        GEN.ev.push(setFC({id:'g'+GEN.ev.length,k:'JE',s,tD,tR,t1,t2,tm:(t1+t2)/2,dur:(t2-t1)/60000,src:'IMCCE',srcd:sd,gen:1},r[3],r[4])); }
      for(const e of (F.mev||[])) if(e.t2>A-6*3600000&&e.t1<A+DAY) GEN.ev.push(Object.assign({},e,{id:'g'+GEN.ev.length,gen:1,mx:1}));   /* phénomènes mutuels de l'IMCCE de cette saison */
      for(const e of dtFromTR(GEN.ev,o=>Object.assign(o,{id:'g'+GEN.ev.length,gen:1}))){ e.id='g'+GEN.ev.length; GEN.ev.push(e); }
      genJO(A); jnGenSpots(A); return; } }
  const a=A-12*3600000, b=A+DAY+12*3600000, st=120000, inD=(x,y)=>x*x+(y*FLAT)**2<1;
  const stOf=q=>{ const E=e5Sat(q), S=e5Sat(q+SHDT(q),1); return E.map((p,i)=>{ const z=S[i]; return [p[2]<0&&inD(p[0],p[1]), z[2]<0&&inD(z[0],z[1]), p[2]>0&&inD(p[0],p[1]), z[2]>0&&inD(z[0],z[1])]; }); };
  const edge=(q0,q1,i,k)=>{ const v0=stOf(q0)[i][k]; for(let n=0;n<7;n++){ const m=(q0+q1)/2; if(stOf(m)[i][k]===v0) q0=m; else q1=m; } return Math.round((q0+q1)/2/1000)*1000; };
  const IV=[[],[],[],[]].map(()=>[[],[],[],[]]), open=[[],[],[],[]].map(()=>[null,null,null,null]); let prev=stOf(a);
  for(let q=a+st;q<=b;q+=st){ const c=stOf(q); for(let i=0;i<4;i++) for(let k=0;k<4;k++) if(c[i][k]!==prev[i][k]){ const tE=edge(q-st,q,i,k);
      if(c[i][k]) open[i][k]=tE; else if(open[i][k]!=null){ IV[i][k].push([open[i][k],tE]); open[i][k]=null; } } prev=c; }
  const rj=98.47/jDistAU(A+DAY/2), hidAt=(i,q)=>stOf(q)[i][2];
  for(let i=0;i<4;i++){ const s=i+1;
    for(const sh of [0,1]) for(const [t1,t2] of IV[i][sh]){ if(t2<A||t1>A+DAY) continue; const tm=(t1+t2)/2, P=sh?e5Sat(tm+SHDT(tm),1)[i]:e5Sat(tm)[i];
      const e=setFC({id:'g'+GEN.ev.length,k:'TR',sh,s,t1,t2,tm,y:P[1],rj,dur:(t2-t1)/60000,src:'calc',srcd:t('calcul de la page (théorie E5)'),e5:null,gen:1}); GEN.tr.push(trlAdd(e)); GEN.ev.push(e); }
    for(const [e1,e2] of IV[i][3]){ if(e2<A||e1>A+DAY) continue; const tD=hidAt(i,e1-60000)?null:e1, tR=hidAt(i,e2+60000)?null:e2; if(tD==null&&tR==null) continue;
      GEN.je.push(jeAdd(s,tD,tR,[])); const t1=tD??tR, t2=tR??tD;
      GEN.ev.push(setFC({id:'g'+GEN.ev.length,k:'JE',s,tD,tR,t1,t2,tm:(t1+t2)/2,dur:(t2-t1)/60000,src:'calc',srcd:t('calcul de la page (théorie E5)'),gen:1})); } }
  genJO(A); jnGenSpots(A); }
/* occultations par Jupiter d'une nuit calculée (hors saison intégrée) */
function genJO(A){ for(const e of joEvents(A-6*3600000,A+DAY,{src:'calc',srcd:'calcul de la page (théorie E5)',gen:1},GEN.ev)){ e.id='g'+GEN.ev.length; GEN.ev.push(e); } joPair(GEN.ev); }
function jnGenSpots(A){
  const hw=90/870.27*DAY, spots=[[null,grsL]].concat(SPOTS.BA&&A>=BA_FROM?[['BA',ts=>spotLon('BA',ts)]]:[]);
  for(const [f,L] of spots){ let q=A; while(q<A+DAY){ let tr=q+(((L(q)-cmII(q))%360+360)%360)/870.27*DAY; tr+=wrap180(L(tr)-cmII(tr))/870.27*DAY; tr+=wrap180(L(tr)-cmII(tr))/870.27*DAY;
      if(tr>=A&&tr<A+DAY) GEN.ev.push(Object.assign({id:'g'+GEN.ev.length,k:'GTR',t1:tr-hw,t2:tr+hw,tm:tr,dur:2*hw/60000,src:'calc',gen:1},f?{f}:{})); q=tr+0.2*DAY; } }
  for(const e of GEN.ev){ e.mutIn=[]; visEv(e); } }
function jnEVs(A){ return (A!=null&&!pevSeason(A+DAY/2)&&GEN.A===A)?GEN.ev:EV0; }
/* phénomènes connus autour d’un instant : saison intégrée, saison affichée dans le calendrier, ou nuit calculée de « Jupiter cette nuit » */
function evPool(ts){ if(pevSeason(ts)) return EV0; if(typeof CS!=='undefined'&&CS.lab&&ts>=CS.A&&ts<CS.B) return EV; return GEN.ev||[]; }
function sceneLow(ts){ const S=moonsLow(ts);
  for(const o of TRL){ if(o.sh && o.t1<=ts && ts<=o.t2) S[o.s-1].sh=trPos(o,ts); }
  return S; }
// Position d'un satellite devant le disque : la théorie simplifiée (moonsLow) ignore l'inclinaison des orbites, alors que la table des transits
// (TRL) donne la latitude et les instants exacts de contact. On corrige moonsLow par l'écart mesuré aux deux contacts : interpolé pendant le
// transit, puis atténué linéairement sur 90 min avant l'entrée et après la sortie, pour un mouvement continu sans saut au bord du disque.
const TRW=90*60000;
function trCorr(o){ if(o._d) return o._d; const f=tt=>{ const m=moonsLow(tt)[o.s-1], p=trPos(o,tt); return [p[0]-m.x,p[1]-m.y]; }; return (o._d=[f(o.t1),f(o.t2)]); }
/* Pendant une occultation mutuelle (± 10 min), le satellite occulté est placé par rapport à l’occultant avec la géométrie du gros plan
   (heures IMCCE) : sans cela, les erreurs individuelles de position (≈ 100–200 km) décalent le contact visible de plusieurs dizaines de secondes. */
let OCL=null;
function mutCorr(s,ts){ if(!OCL) OCL=mutAll().filter(e=>e.k==='OC'&&e.fr&&e.fr.length>1); const W=600000;
  for(const e of OCL){ if(e.b!==s||ts<e.t1-W||ts>e.t2+W) continue;
    const w=ts<e.t1?1-(e.t1-ts)/W:ts>e.t2?1-(ts-e.t2)/W:1, tc=Math.max(e.t1,Math.min(e.t2,ts)), f=frameAt(e,Math.max(-e.half,Math.min(e.half,(tc-e.tm)/60000)));
    const M=moonsLow(tc), A=satXY0(e.a,tc,M[e.a-1]), B=satXY0(s,tc,M[s-1]);
    return [(A[0]-f[0]/RJ-B[0])*w,(A[1]-f[1]/RJ-B[1])*w]; }
  return null; }
function satXY(s,ts,m){ const P=satXY0(s,ts,m), c=mutCorr(s,ts); return c?[P[0]+c[0],P[1]+c[1]]:P; }
function satXY0(s,ts,m){ m=m||moonsLow(ts)[s-1]; let dx=0,dy=0;
  for(const o of TRL){ if(o.sh||o.s!==s||ts<o.t1-TRW||ts>o.t2+TRW) continue; const [a,b]=trCorr(o);
    if(ts<o.t1){ const w=1-(o.t1-ts)/TRW; dx=a[0]*w; dy=a[1]*w; }
    else if(ts>o.t2){ const w=1-(ts-o.t2)/TRW; dx=b[0]*w; dy=b[1]*w; }
    else { const u=(ts-o.t1)/(o.t2-o.t1); dx=a[0]+(b[0]-a[0])*u; dy=a[1]+(b[1]-a[1])*u; }
    break; }
  return [m.x+dx,m.y+dy]; }
function trPos(o,ts){ const yF=o.y*FLAT, xl=Math.sqrt(Math.max(0,1-yF*yF)); const u=(ts-o.t1)/(o.t2-o.t1); if(o.sh){ const p=shPos(o,ts,xl,yF,u); if(p) return p; } return [-xl+2*xl*u, o.y]; }
/* Ombre sur le globe : l'ombre est le point où le rayon solaire passant par le satellite touche la surface de Jupiter.
   Son décalage par rapport au satellite vaut k × (Z − zs), où k est la tangente de l'angle de phase (composante est-ouest), Z la distance
   du satellite au plan du ciel passant par le centre de Jupiter et zs la hauteur de la surface au point de l'ombre : décalage maximal aux
   bords du disque, plus petit au centre. Une interpolation linéaire entre l'entrée et la sortie plaçait l'ombre trop loin vers l'ouest au
   milieu du passage (≈ 0,1 rayon pour Io avant l'opposition). k est mesuré au contact situé au bord du disque (côté éclairé : l'entrée
   avant l'opposition, la sortie après ; l'autre contact a lieu sur le terminateur), puis on calcule l’intersection exacte du rayon avec le disque (cercle de rayon xl à la latitude de l’ombre). */
function shPos(o,ts,xl,yF,u){ try{
  if(o._k===undefined){ const a=moonsLow(o.t1)[o.s-1], b=moonsLow(o.t2)[o.s-1], Z1=-a.z, Z2=-b.z;
    if(!(Z1>0.5&&Z2>0.5)) o._k=null;
    else { const kE=(-xl-a.x)/Z1, kW=(xl-b.x)/Z2, west=kE>0; // west : ombre à l'ouest du satellite (avant l'opposition)
      // contact au bord (côté éclairé) : x = ±xl, zs = 0 ; contact sur le terminateur (autre côté) : xs + k·Z = ±xl·√(1+k²)
      let kT=west?kW:kE; for(let i=0;i<6;i++) kT= west? (xl*Math.sqrt(1+kT*kT)-b.x)/Z2 : (-xl*Math.sqrt(1+kT*kT)-a.x)/Z1;
      o._k=((west?kE:kW)+kT)/2; o._kk=[west?kE:kW,kT]; } }
  const k=o._k; if(k===null) return null; const m=moonsLow(ts)[o.s-1], A=m.x+k*(-m.z), r2=xl*xl, D=Math.max(0,r2*(1+k*k)-A*A);
  const zs=(A*k+Math.sqrt(D))/(1+k*k); // premier point touché par le rayon solaire (le plus proche de la Terre)
  return [Math.max(-xl,Math.min(xl,A-k*zs)),o.y]; }catch(_){ return null; } }

/* Ombre physique d’un satellite sur Jupiter : cônes d’ombre et de pénombre (Soleil de ≈ 6′ vu de Jupiter), intersectés avec le globe aplati, pixel par pixel.
   En chaque point : part du disque solaire masquée par le satellite (recouvrement de deux disques) → dégradé continu, sans cassure. */
function discOverlap(r1,r2,d){ if(d>=r1+r2) return 0; if(d<=Math.abs(r1-r2)) return Math.PI*Math.min(r1,r2)**2;
  const a=r1*r1*Math.acos(Math.max(-1,Math.min(1,(d*d+r1*r1-r2*r2)/(2*d*r1)))), b=r2*r2*Math.acos(Math.max(-1,Math.min(1,(d*d+r2*r2-r1*r1)/(2*d*r2)))), c=0.5*Math.sqrt(Math.max(0,(-d+r1+r2)*(d+r1-r2)*(d-r1+r2)*(d+r1+r2))); return a+b-c; }
function shadowPhys(x,cx,cy,R,o,ts){ try{
  const yF=o.y*FLAT, xl=Math.sqrt(Math.max(0,1-yF*yF)); shPos(o,ts,xl,yF,0); const k=o._k; if(k==null) return false;
  const m=moonsLow(ts)[o.s-1], n=Math.hypot(k,1), sv=[-k/n,0,-1/n], S=[m.x,o.y,m.z], Rs=RKM[o.s]/RJ;
  const rAU=(typeof LTAB!=='undefined'&&LTAB)?ltI('jr',ts):5.2, aS=696000/(rAU*1.496e8);   // rayon angulaire du Soleil vu de Jupiter (rad)
  const dist=Math.abs(m.z)*n, rp=Rs+dist*aS;
  /* centre de l’ombre : rayon solaire passant par le satellite, intersecté avec le globe aplati ; près du bord, l’ombre s’étire d’autant que la lumière arrive rasante */
  const F2=FLAT*FLAT, qa=sv[0]*sv[0]+sv[2]*sv[2], qb=-2*(S[0]*sv[0]+S[2]*sv[2]), qc=S[0]*S[0]+S[1]*S[1]*F2+S[2]*S[2]-1, disc=qb*qb-4*qa*qc;
  let tt=disc>=0?(-qb-Math.sqrt(disc))/(2*qa):-qb/(2*qa); let cu=S[0]-tt*sv[0], cz=S[2]-tt*sv[2], cv=S[1]; if(disc<0){ const nn=Math.sqrt(cu*cu+(cv*FLAT)**2+cz*cz)||1; cu/=nn; cv/=nn; cz/=nn; }
  const nN=Math.hypot(cu,cv*F2,cz)||1, cosI=Math.abs((cu*sv[0]+cz*sv[2])/nN);
  /* transformation du canevas (échelle de l’écran, rotation éventuelle du globe) : on travaille en pixels réels puis on revient aux coordonnées du dessin */
  const M=x.getTransform(), Mi=M.inverse(), sc=Math.hypot(M.a,M.b), C=M.transformPoint({x:cx+cu*R,y:cy-cv*R}), hw=Math.ceil(Math.min(1.3*R*sc,3.2*rp*R*sc/Math.max(cosI,0.06)))+3;
  const BX=Math.max(0,Math.floor(C.x-hw)), BY=Math.max(0,Math.floor(C.y-hw)), BW=Math.min(x.canvas.width,Math.ceil(C.x+hw))-BX, BH=Math.min(x.canvas.height,Math.ceil(C.y+hw))-BY; if(BW<=0||BH<=0) return true;
  const A0=Math.PI*aS*aS; if(glShadow(x,cx,cy,R,S,sv,aS,Rs,A0,BX,BY,BW,BH,Mi)) return true;
  const img=x.getImageData(BX,BY,BW,BH), d=img.data;
  for(let j=0;j<BH;j++) for(let i=0;i<BW;i++){ const L=Mi.transformPoint({x:BX+i+.5,y:BY+j+.5}), u=(L.x-cx)/R, v=-(L.y-cy)/R, q=1-u*u-(v*FLAT)**2; if(q<=0) continue;
    const z=-Math.sqrt(q);   // point visible du globe (côté Terre) ; le globe est dessiné entièrement éclairé, donc l’ombre va jusqu’au bord visible
    const Dx=S[0]-u, Dy=S[1]-v, Dz=S[2]-z, dl=Math.hypot(Dx,Dy,Dz), ca=(Dx*sv[0]+Dy*sv[1]+Dz*sv[2])/dl; if(ca<=0) continue;
    const sep=Math.acos(Math.min(1,ca)), aT=Rs/dl; if(sep>=aS+aT) continue;
    const f=discOverlap(aS,aT,sep)/A0, g=1-0.94*f, p=(j*BW+i)*4; d[p]*=g; d[p+1]*=g; d[p+2]*=g; }
  x.putImageData(img,BX,BY); return true; }catch(_){ return false; } }
/* dessine les ombres proches de l’instant ts (pénombre comprise) ; repli sur le disque noir simple si le calcul est impossible */
function drawShadows(x,cx,cy,R,ts,list){ (list||TRL.filter(o=>o.sh&&o.t1-12*60000<=ts&&ts<=o.t2+12*60000)).forEach(o=>{ if(shadowPhys(x,cx,cy,R,o,ts)) return; if(!(o.t1<=ts&&ts<=o.t2)) return; const [px,py]=trPos(o,ts), r=Math.max(2/ZS,RKM[o.s]/RJ*R*1.15);
  x.fillStyle='rgba(0,0,0,.93)'; x.beginPath(); x.arc(cx+px*R,cy-py*R,r,0,7); x.fill(); }); }
function drawGlobePlain(e,ts){
  const H=MHc?MHc.c1:Math.min(380,Math.max(250,cv1.clientWidth*0.62));
  const {x,w,h}=fitCanvas(cv1,H); x.fillStyle='#03050c'; x.fillRect(0,0,w,h);
  const ML=moonsLow(ts);
  const ext=isJ(e)?Math.max(2.6,Math.abs(ML[e.s-1].x)+0.9):2.6; const R=Math.min(w/2/ext, h/2/1.45); const cx=w/2, cy=h/2;
  zmApply(x,w,h,cx,cy,R,jTarget(e,ts));
  /* tous les satellites, pas seulement ceux du phénomène : ceux de derrière avant le globe (sortie d’occultation progressive), les autres après */
  const LBK=[]; zOrd(ML).forEach(([o,i])=>{ const s=i+1; if(o.z>0){ const P=satXY(s,ts,o); o={...o,x:P[0],y:P[1]}; } if(o.z<=0||(Math.abs(o.x)>ext&&(ZS>=1&&!(ZM.u||ZM.v)))||Math.hypot(o.x,o.y*FLAT)<1-RKM[s]/RJ*1.1) return; const X=cx+o.x*R, Y=cy-o.y*R, r=Math.max(2.5/ZS,RKM[s]/RJ*R), l=satLight(s,ts);
    satBody(x,X,Y,r,s,l); LBK.push([x,NAMES[s]+(l<0.02?' '+t('(dans l’ombre)'):''),X,Y-r-6/ZS,'#c9d2ea','12px system-ui']); });
  jupiter(x,cx,cy,R); drawGRS(x,cx,cy,R,ts); LBK.forEach(L=>label(...L));
  { zOrd(ML).forEach(([o,i])=>{ const s=i+1; if(o.z>0) return; { const P=satXY(s,ts,o); o={...o,x:P[0],y:P[1]}; } if(Math.abs(o.x)>ext&&(ZS>=1&&!(ZM.u||ZM.v))) return; if(TRL.some(q=>!q.sh&&q.s===s&&q.t1-25*60000<=ts&&ts<=q.t2+25*60000)) return;
      let dark=false; if(e.k==='JE'&&s===e.s){ dark = (e.tD&&e.tR)? (ts>=e.tD&&ts<=e.tR) : e.tD? ts>=e.tD : ts<=e.tR; }
      const X=cx+o.x*R, Y=cy-o.y*R, r=Math.max(2.5/ZS,RKM[s]/RJ*R); satBody(x,X,Y,r,s,satLight(s,ts));
      if(dark){ x.strokeStyle='rgba(207,216,227,.6)'; x.lineWidth=1/ZS; x.setLineDash([2/ZS,2/ZS]); x.beginPath(); x.arc(X,Y,r+2/ZS,0,7); x.stroke(); x.setLineDash([]); x.lineWidth=1; }
      label(x,NAMES[s]+(dark?' '+t('(dans l’ombre)'):''),X,Y-r-6/ZS,isJ(e)&&s===e.s?SCOL[s]:'#c9d2ea',(isJ(e)&&s===e.s?'bold ':'')+'12px system-ui'); }); }
  const near=TRL.filter(o=>o.t1-25*60000<=ts && ts<=o.t2+25*60000);
  drawShadows(x,cx,cy,R,ts);
  near.filter(o=>!o.sh).sort((p,q)=>ML[q.s-1].z-ML[p.s-1].z).forEach(o=>{ const [px,py]=satXY(o.s,ts,ML[o.s-1]); if(Math.abs(px)>2.5&&(ZS>=1&&!(ZM.u||ZM.v))) return; const X=cx+px*R, Y=cy-py*R, r=Math.max(2.5/ZS,RKM[o.s]/RJ*R);
    satBody(x,X,Y,r,o.s); 
    label(x,NAMES[o.s],X,Y-r-6/ZS,o===e?SCOL[o.s]:'#c9d2ea',(o===e?'bold ':'')+'12px system-ui'); });
  near.filter(o=>o.sh && o.t1<=ts && ts<=o.t2).forEach((o,i)=>{ const [px,py]=trPos(o,ts); label(x,t('ombre {0}',NAMES_DE[o.s]),cx+px*R,cy-py*R+(i%2?-10:18)/ZS,o===e?'#ffe9c9':'#d8cbb8',(o===e?'bold ':'')+'11.5px system-ui'); });
  zmEnd(x,w,h);
  x.fillStyle='#9aa7c7'; x.font='11px system-ui'; x.textAlign='right'; x.fillText(t('N ↑   O →'),w-10,16); cmTag(x,w,h,ts);
}

