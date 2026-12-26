"""Independent heat operator and nonnegative least-squares contact check."""
import subprocess
import re
import numpy as np
from scipy.optimize import nnls

def sweep(dx,dt):
    x=np.arange(0,320+dx,dx)
    weight=np.ones_like(x,dtype=float)
    weight[[0,-1]]=0.5
    T=np.zeros((2,len(x)))
    D=np.diff(np.eye(len(x)),2,axis=0)
    ops=[D[:,(x%spacing)!=0] for spacing in (320,160,80)]
    peaks=np.zeros(3)
    for i in range(round(40/dt)):
        q=np.exp(-0.5*((x-(i+0.5)*8*dt)/12)**2)
        diffusion=np.diff(np.pad(T,((0,0),(1,1)),mode='reflect'),2,axis=1)/dx**2
        diffusion+=(T[::-1]-T)/9
        T+=dt*.045/.0039*diffusion
        T[0]+=q*960*dt/(weight@q*dx*40*3*.0039)
        if (i+1)%round(.2/dt):continue
        assert abs(np.sum(T@weight)*dx*40*3*.0039-960*(i+1)*dt)<1e-6
        target=-dx**2*12e-6*(T[0,1:-1]-T[1,1:-1])/3
        for k,op in enumerate(ops):
            w,_=nnls(op,target)
            peaks[k]=max(peaks[k],max(w))
    return peaks

if __name__=='__main__':
    log=subprocess.run(['build/ga/bench','span'],capture_output=True,text=True,check=True).stderr
    blood=np.array([float(n) for n in re.findall(r'peak (\S+) mm',log)])
    for dx,dt in [(4,.025),(2,.0125)]:
        result=sweep(dx,dt)
        print(f'{dx} mm, {dt} s, peaks {result}, differences from Blood {result-blood}',flush=True)
        if dx==4: np.testing.assert_allclose(result,blood,atol=1e-8,rtol=0)
