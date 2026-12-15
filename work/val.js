const d=require('./data2.json'), ref=require('./ref_liege.json'), E=d.eph;
const r=Math.PI/180;
function interp(arr,ts,isRA){const k=(ts-E.t0)/E.step,i=Math.floor(k),u=k-i;let a=arr[i],b=arr[i+1];if(isRA){if(b-a>180)b-=360;if(a-b>180)b+=360;}return a+(b-a)*u;}
function gmst(ts){const jd=ts/86400000+2440587.5,T=(jd-2451545)/36525;return ((280.46061837+360.98564736629*(jd-2451545)+0.000387933*T*T)%360+360)%360;}
function alt(ts,lat,lon,ra,dec){const H=(gmst(ts)+lon-ra)*r;return Math.asin(Math.sin(lat*r)*Math.sin(dec*r)+Math.cos(lat*r)*Math.cos(dec*r)*Math.cos(H))/r;}
let mx=0,ms=0;
for(const [t,j,s] of ref){const a=alt(t,50.6326,5.5797,interp(E.jra,t,1),interp(E.jdec,t)),b=alt(t,50.6326,5.5797,interp(E.sra,t,1),interp(E.sdec,t));mx=Math.max(mx,Math.abs(a-j));ms=Math.max(ms,Math.abs(b-s));}
console.log('écart max Jupiter',mx.toFixed(3),'Soleil',ms.toFixed(3));
