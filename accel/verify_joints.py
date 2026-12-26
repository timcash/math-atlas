"""Compare the Blood section solver to a matrix heat operator and an independent
root solve. No fitted parameters or measurements. Run from any directory."""
import csv
from pathlib import Path
import numpy as np
from scipy import sparse, optimize
from scipy.sparse.linalg import factorized

BENCH = Path(__file__).resolve().parents[1] / 'bench'
CAP, K, H = .0043175, .042, .00003
NAMES = ['butt','lap','tee']
TIMES = [1,2,2.5,3,4,5,10,20,60,180,600,1200]


def geometry(kind, h):
    y,z = np.meshgrid(np.arange(-60,60,h)+h/2,np.arange(0,56,h)+h/2)
    if kind=='butt':
        inside = z<8
    elif kind=='lap':
        inside = ((z<8)&(y<20)) | ((z>8)&(z<16)&(y>-20))
    else:
        inside = (z<8) | (abs(y)<4)
    n = inside.sum()
    ids = np.full(inside.shape,-1)
    ids[inside] = np.arange(n)
    y,z = y[inside],z[inside]
    diff,conduct = [],[]
    for a,b in [(ids[:,1:],ids[:,:-1]),(ids[1:,:],ids[:-1,:])]:
        valid = (a>=0)&(b>=0)
        u,v = a[valid],b[valid]
        rows = np.arange(len(u))
        mat = sparse.csr_matrix((np.tile([1.,-1.],(len(u),1)).ravel(),
            (rows.repeat(2),np.column_stack((u,v)).ravel())),shape=(len(u),n))
        diff.append(mat)
        lap = (kind=='lap')&(z[u]>8)&(z[v]<8)&(y[u]>-14)
        conduct.extend(np.where(lap,h/(h/K+1/.002),K))
    D = sparse.vstack(diff,format='csr')
    boundary = 4-np.asarray(abs(D).sum(axis=0)).ravel()
    L = -(D.T@sparse.diags(conduct)@D+sparse.diags(boundary*H*h))/(CAP*h*h)
    yc = {'butt':0,'lap':-20,'tee':-4}[kind]
    gauss = np.exp(-.5*(((y-yc)/4)**2+((z-8)/3)**2))
    return np.column_stack((np.ones(n),y,z)),L,gauss/(gauss.sum()*CAP*h*h)


def solve(kind,energy,h,dt,method,release=0):
    B,L,source = geometry(kind,h)
    temp = np.zeros(len(source))
    pl = temp.copy()
    strain = np.zeros(3)
    pulse = np.exp(-2*((np.arange(round(5/dt))+.5)*dt-2.5)**2)
    pulse *= energy/pulse.sum()
    peak = 0.
    matrices = {}
    # Solve all linear heat steps with a sparse matrix. For the refinement
    # use Crank-Nicolson with cached LU instead of forward Euler fluxes.
    t = 0.
    rows = []
    while t<1200-1e-8:
        step = dt if method=='explicit' or t<10 else (.25 if t<60 else 1.)
        if step not in matrices:
            I = sparse.eye(len(source),format='csc')
            matrices[step] = ((I+step*L,None) if method=='explicit' else
                (I+.5*step*L,factorized((I-.5*step*L).tocsc())))
        A,inv = matrices[step]
        temp = A@temp
        if t<5: temp += pulse[round(t/dt)]*source
        if inv: temp = inv(temp)
        t = round(t+step,8)
        if method=='explicit' and t>10 and (round(t*20)%(10 if t<=60 else 100)):
            continue
        T = 20+temp
        peak = max(peak,T.max())
        E = 2e5*np.interp(T,np.arange(0,1201,100),[1,1,.9,.8,.7,.6,.31,.13,.09,.068,.045,.023,0])
        Y = 355*np.interp(T,np.arange(0,1201,100),[1,1,1,1,1,.78,.47,.23,.11,.06,.04,.02,0])
        thermal = temp*12e-6
        # End rotation locked until release. At the instant of opening,
        # equilibrate a second time at exactly the same temperature.
        for dim in ([2,3] if t==release else [2] if t<release else [3]):
            basis = B[:,:dim]
            def stress(q):
                return np.clip(E*(basis@q-thermal-pl),-Y,Y)
            def tangent(q):
                active = abs(E*(basis@q-thermal-pl)) < Y
                return basis.T@((E*active)[:,None]*basis)
            result = optimize.root(lambda q: basis.T@stress(q),strain[:dim],jac=tangent,method="lm",tol=1e-11)
            strain[:dim] = result.x
            sig = stress(result.x)
            assert np.max(abs(basis.T@sig))*h*h<1e-4, (kind,t,result.message)
            pl = basis@result.x-thermal-np.divide(sig,E,out=np.zeros_like(sig),where=E>0)
        if t in TIMES:
            linear = np.linalg.lstsq(B*np.sqrt(E)[:,None],thermal*np.sqrt(E),rcond=None)[0]
            rows.append([t,T.max(),peak,-7200*linear[2],-7200*strain[2],-7200*strain[1],abs(sig).max(),abs(pl).max()])
    return np.array(rows)


def main():
    with (BENCH/'joints.csv').open() as f:
        data = list(csv.DictReader(f))
    assert len(data)==108
    err = np.zeros(8)
    results = []
    for i,kind in enumerate(NAMES):
        for energy in (150,225,300):
            baseline = solve(kind,energy,2,.05,'explicit')
            observed = np.array([[float(v) for v in list(r.values())[2:10]] for r in data
                                 if int(r['kind'])==i and float(r['J_per_mm'])==energy])
            np.testing.assert_allclose(observed,baseline,atol=1e-6,rtol=1e-8)
            err = np.maximum(err,abs(observed-baseline).max(axis=0))
            for h,dt,method in [(2,.05,'explicit'),(2,.025,'CN'),(1,.025,'CN')]:
                result = baseline if method=='explicit' else solve(kind,energy,h,dt,method)
                results.append([kind,energy,h,dt,method,*result[-1,1:]])
            print(kind,energy,'verified',flush=True)
    print('maximum differences',err)
    assert max(float(r['heat_error_J_per_mm']) for r in data)<1e-7
    assert max(float(r['balance_N']) for r in data)<1e-7
    with (BENCH/'joint-refinement.csv').open('w') as f:
        w = csv.writer(f,lineterminator='\n')
        w.writerow(['joint','J_per_mm','h_mm','early_dt_s','scheme',*list(data[0])[3:10]])
        w.writerows(results)


if __name__=='__main__':
    main()
