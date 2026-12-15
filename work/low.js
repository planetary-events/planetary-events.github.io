function moonsLow(ts){ const r=Math.PI/180, d=ts/86400000+2440587.5+69.2/86400-2451545.0;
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
  return [[u1+c1,r1],[u2+c2,r2],[u3+c3,r3],[u4+c4,r4]].map(([u,ra])=>{ const x=ra*Math.sin(u*r), y=-ra*Math.cos(u*r)*Math.sin(DE*r), z=-ra*Math.cos(u*r);
    return {x,y,z,e:0,h:(z>0 && x*x+(y*1.071374)**2<1)?1:0,sh:null}; });
}
if(typeof module!=='undefined') module.exports=moonsLow;
