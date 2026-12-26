"""Independent numerical checks for the Blood plate model, using only NumPy.

Run after regenerating bench/{thermal,clamps}.csv. This is verification against
another discretization/implementation, not comparison with measured hardware.
"""
import csv
from itertools import product
from pathlib import Path
import numpy as np

out = Path(__file__).resolve().parent.parent / "bench"
CAP = 0.0043175
ALPHA = 0.042 / CAP
V = 0.30
D = 200000 * 8**3 / (12 * (1 - V**2))


def operator(n, width, conduct, losses=(0., 0.)):
    a = np.diff(np.eye(n), axis=0)
    g = -conduct * (a.T @ a) / width**2
    g[0, 0] -= losses[0]
    g[-1, -1] -= losses[-1]
    return np.linalg.eigh(g)


def integrate(refine, layers, multiplier=1):
    nx, ny = 120 * refine, 30 * refine
    h, dz = 5 / refine, 8 / layers
    x = (np.arange(nx) + .5) * h - 300
    y = (np.arange(ny) + .5) * h
    z = 4 - (np.arange(layers) + .5) * dz
    dt = .125 / multiplier
    a, b = dt*ALPHA/h**2, dt*ALPHA/dz**2
    losses = np.array([.00003, .000085]) / (CAP*dz)
    assert 4*a+2*b+max(losses)*dt <= 1
    t = np.zeros((layers, ny, nx))
    peak = t.copy()
    for step in range(120*8*multiplier):
        # Conservative flux through each interior face, assembled in pairs.
        change = np.zeros_like(t)
        for axis, weight in enumerate([b, a, a]):
            front = np.moveaxis(t, axis, 0)
            flux = weight * (front[1:] - front[:-1])
            update = np.moveaxis(change, axis, 0)
            update[:-1] += flux
            update[1:] -= flux
        change[0] -= losses[0]*dt*t[0]
        change[-1] -= losses[1]*dt*t[-1]
        if step < 60*8*multiplier:
            offset = x - (-240+8*dt*(step+.5))
            source = np.exp(-(offset[None,:]**2 + y[:,None]**2)/(2*3.6**2))
            source[:,abs(offset)>30] = 0
            source[y>=30,:] = 0
            change[0] += source*(1800*dt/(source.sum()*h**2*dz*CAP))
        t += change
        np.maximum(peak,t,out=peak)
    # Once every cell is below the shrinkage threshold, further cooling
    # cannot add inelastic strain. Evaluate powers of the same stable Euler
    # update in a separated eigenbasis instead of marching to 1200 s.
    assert t.max() < .0014/.000012
    lx, ux = operator(nx,h,ALPHA)
    ly, uy = operator(ny,h,ALPHA)
    lz, uz = operator(layers,dz,ALPHA,losses)
    modes = np.einsum('ai,bj,ck,abc->ijk',uz,uy,ux,t,optimize=True)
    modes *= (1+dt*(lz[:,None,None]+ly[None,:,None]+lx))**(1080*8*multiplier)
    end = np.einsum('ai,bj,ck,ijk->abc',uz,uy,ux,modes,optimize=True)
    strain = 12e-6*end-.32*np.maximum(0,12e-6*peak-.0014)
    natural = -12*dz/8**3*np.einsum('k,kji->ji',z,strain)
    return x, y, natural, peak.max()+20, end.max()+20


def mechanical(x, y, natural, degree):
    # Solve K + B.T k B directly, independently of the Blood compliance
    # correction. Try every pad contact subset and check complementarity.
    xx, yy = np.meshgrid(x/300, y/150)
    pairs = [(i,j) for i,j in product(range(degree+1),range(0,degree+1,2)) if i+j>1]
    def derivative(u,n,d,L):
        if n<d: return np.zeros_like(u)
        return u**(n-d) * np.prod([n-a for a in range(d)]) / L**d
    def mat(i,j):
        return np.array([(derivative(xx,l,i,300)*derivative(yy,m,j,150)).ravel()
                         for l,m in pairs])
    a,b,c = mat(2,0),mat(0,2),mat(1,1)
    factor = D*(x[1]-x[0])**2
    stiff = factor*(a@a.T+b@b.T+V*(a@b.T+b@a.T)+2*(1-V)*c@c.T)
    load = factor*(1+V)*(a+b)@natural.ravel()
    def gap(x0,y0):
        return np.array([(x0/300)**i*(y0/150)**j if j else 0 for i,j in pairs])
    mid = gap(0,150)
    free = mid@np.linalg.solve(stiff,load)
    pads = np.array([gap(x0,125) for x0 in [-180,180]])
    for active in product([False,True],repeat=2):
        b = pads[list(active)]
        sol = np.linalg.solve(stiff+10000*b.T@b,load)
        if np.all((pads@sol>0)==active):
            forces = 10000*np.maximum(0,pads@sol)
            return free, mid@sol, free-mid@sol, *forces
    raise ArithmeticError('No admissible contact set')


def main():
    with (out/'clamps.csv').open() as f:
        trials = list(csv.DictReader(f))
    assert len(trials)==120
    ref = next(r for r in trials if float(r['station_mm'])==180 and r['time_s']=='1200'
               and float(r['power_W'])==3600)
    with (out/'thermal.csv').open() as f:
        th = next(r for r in csv.DictReader(f) if float(r['power_W'])==3600 and r['time_s']=='1200')
    with (out/'refinement.csv').open('w') as f:
        w = csv.writer(f,lineterminator='\n')
        w.writerow(['h_mm','layers','dt_s','degree','peak_C','final_C','free_mm','held_mm',
                    'springback_mm','left_N','right_N'])
        for h,n,m in [(1,3,1),(1,3,2),(1,3,4),(2,3,4),(2,6,4),(3,9,9)]:
            x,y,natural,peak,end = integrate(h,n,m)
            for degree in [4,6,8]:
                vals = mechanical(x,y,natural,degree)
                row = [5/h,n,.125/m,degree,peak,end,*vals]
                w.writerow(row)
                f.flush()
                print(' '.join(f'{e:.7g}' for e in row),flush=True)
                if m==1 and degree==4:
                    expected=[float(ref[k]) for k in ('free_mm','held_mm','springback_mm','left_pad_N','right_pad_N')]
                    np.testing.assert_allclose(vals,expected,rtol=1e-8,atol=1e-8)
                    np.testing.assert_allclose([peak,end],[float(th['peak_C']),float(th['hot_C'])],atol=1e-7)
    for r in trials:
        assert abs(float(r['free_mm'])-float(r['released_mm']))<1e-9
        assert float(r['pad_residual_N'])<1e-6 and abs(float(r['energy_error_J']))<1e-5
    print('Baseline reproduced, balances checked. Inspect refinement.csv for sensitivity.')


if __name__=='__main__':
    main()
