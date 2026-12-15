import json,base64,numpy as np
exec(open('gen_mars_long.py').read())
jup=eph['jupiter barycenter']
o=earth.at(t)
jra,jdec,jdd=o.observe(jup).apparent().radec(epoch='date')
M=MARS; dSC=[((a-b)%360) for a,b in zip(M['SSL'],M['CM'])]
cols={'sra':M['sra'],'sdec':M['sdec'],'jra':list(jra._degrees),'jdec':list(jdec.degrees),'mra':M['ra'],'mdec':M['dec']}
for k in ['D','k','P','De','Ds','CM','chi','mag','dist']: cols['m_'+k]=M[k]
cols['m_dSC']=dSC
from pymeeus.Epoch import Epoch
from pymeeus.Sun import Sun as _S
from pymeeus.Jupiter import Jupiter as _J
sO,sB,sR,jl,jb,jr=[],[],[],[],[],[]
for m in MS:
  e=Epoch(m/86400000+2440587.5+69.2/86400)
  O,b,R=_S.geometric_geocentric_position(e,True); l,bb,r=_J.geometric_heliocentric_position(e,True)
  sO.append(float(O)); sB.append(float(b)); sR.append(float(R)); jl.append(float(l)); jb.append(float(bb)); jr.append(float(r))
cols.update({'sO':sO,'sB':sB,'sR':sR,'jl':jl,'jb':jb,'jr':jr})
keys=list(cols); arr=np.array([cols[k] for k in keys],dtype=float)   # K x n
q=np.round(arr*1e5).astype(np.int64)
ANG={'sra','jra','mra','m_P','m_CM','m_chi','m_dSC','sO','jl'}
for r,kk in enumerate(keys):
  dq=np.diff(q[r]);
  if kk in ANG: dq=(dq+18000000)%36000000-18000000
  q[r,1:]=dq
q=q.astype('<i4')
d={'t0':int(MS[0]),'step':86400000,'n':int(len(MS)),'keys':keys,'b':base64.b64encode(q.tobytes()).decode()}
assert all(np.diff(MS)==86400000), set(np.diff(MS))
json.dump(d,open('ltab.json','w'),separators=(',',':'))
import datetime
print(len(MS),datetime.datetime.utcfromtimestamp(MS[0]/1000),datetime.datetime.utcfromtimestamp(MS[-1]/1000),len(json.dumps(d))//1024,'KB')
