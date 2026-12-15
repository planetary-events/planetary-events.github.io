import faulthandler, sys; faulthandler.dump_traceback_later(12, exit=True)
print('start', flush=True)
from engine import *
print('imported', flush=True)
a=2461481.5; STEP=10/1440; grid=[a+k*STEP for k in range(400)]
i=1; F=sol
def f(t):
    print('f',repr(t),flush=True)
    return (F(t)[i-1][0]**2 + (F(t)[i-1][1]*FLAT)**2 - 1.0) if F(t)[i-1][2] < 0 else 1.0
r=bisect(f,grid[320],grid[321]); print(r)
