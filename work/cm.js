function cm2(jd){ const r=Math.PI/180, d=jd-2451545.0;
 const V=172.74+0.00111588*d, M=357.529+0.9856003*d, N=20.020+0.0830853*d+0.329*Math.sin(V*r), J=66.115+0.9025179*d-0.329*Math.sin(V*r);
 const A=1.915*Math.sin(M*r)+0.020*Math.sin(2*M*r), B=5.555*Math.sin(N*r)+0.168*Math.sin(2*N*r), K=J+A-B;
 const R=1.00014-0.01671*Math.cos(M*r)-0.00014*Math.cos(2*M*r), rr=5.20872-0.25208*Math.cos(N*r)-0.00611*Math.cos(2*N*r);
 const D=Math.sqrt(rr*rr+R*R-2*rr*R*Math.cos(K*r)), psi=Math.asin(R/D*Math.sin(K*r))/r;
 let w1=210.98+877.8169088*(d-D/173)+psi-B; let w2=187.23+870.1869088*(d-D/173)+psi-B;
  let C=57.2958*(2*rr*D+R*R-rr*rr-D*D)/(4*rr*D); if(Math.sin(K*r)>0) C=-C; w1+=C; w2+=C;
 return [((w1%360)+360)%360, ((w2%360)+360)%360];
}
console.log(cm2(2448972.50068)); // Meeus ex. 43.a : 1992 déc 16 0h TD -> ω1≈268.06, ω2≈72.74
