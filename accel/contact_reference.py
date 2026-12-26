"""Independent plate mechanics, common thermal load and 5 mm contact samples.

Run with verify_plate.py. The reference uses a primal convex program instead
of the native dual contact algorithm. Units are mm, N and N mm.
"""
import clarabel
import numpy as np
from scipy import sparse as sp

KPAD = 10000.
TRAVEL = 500/KPAD
WEIGHT = 7850*.6*.15*.008*9.81
X, Y = np.arange(-300,301,5), np.arange(0,151,5)
MID = 60


def contact(K, rhs, B, station=180, opening=0., fast=False):
    """Minimize elastic + gravitational + spring potential under Bq >= 0."""
    B = sp.csr_matrix(B)
    n = 2*station//10
    pads = B[25*121+np.array([MID-n,MID+n])]
    P = sp.triu(sp.block_diag((K/KPAD,np.eye(2))),format='csc')
    cost = np.r_[-rhs/KPAD,0.,0.]
    on = np.ones(B.shape[0],bool)
    if fast:
        on[:] = False
        on[::30] = True
    settings = clarabel.DefaultSettings()
    settings.verbose = False
    settings.max_threads = 1
    settings.tol_gap_abs = settings.tol_gap_rel = settings.tol_feas = 1e-12
    for _ in range(40):
        A = sp.bmat([[-B[on],None],[pads,-sp.eye(2)]],format='csc')
        bound = np.r_[np.zeros(on.sum()), np.full(2,opening-TRAVEL)]
        result = clarabel.DefaultSolver(P,cost,A,bound,
            [clarabel.NonnegativeConeT(len(bound))],settings).solve()
        if str(result.status) not in ('Solved','AlmostSolved'):
            raise ValueError(result.status)
        q = np.array(result.x[:-2])
        z = B@q
        if z.min() >= -1e-9:
            break
        on |= z < -1e-9
    assert z.min() >= -1e-9
    force = np.maximum(0,pads@q+TRAVEL-opening)*KPAD
    reactions = np.zeros_like(z)
    reactions[on] = np.array(result.z[:-2])*KPAD
    assert abs(reactions.sum()-WEIGHT-force.sum())<1e-4
    # With only a central support the sampled plane leaves a small range
    # of neutral pitches. Use a horizontal central tangent where feasible.
    if z[MID]<2e-9 and not force.any():
        if sp.issparse(K):
            slope = (z[MID+1]-z[MID-1])/10
        else:
            slope = (4*(z[MID+1]-z[MID-1])/10-(z[MID+2]-z[MID-2])/20)/3
        level = z-np.tile(X,len(Y))*slope
        if level.min()>=-2e-9:
            z = level
    return z[-61]-z[MID],*force,z.max(),z.reshape(31,121)[:,MID]


# Bicubic C1 rectangular plate elements. Each vertex owns value, two
# scaled slopes and mixed derivative. Remove odd y derivatives at the seam.
def hermite(x, length, h, d, symmetric=False):
    element = np.minimum((x/h).astype(int),length//h-1)
    u = x/h-element
    coeff = np.array([[1,0,-3,2],[0,1,-2,1],[0,0,3,-2],[0,0,-1,1]])
    H = np.polynomial.polynomial.polyder(coeff.T,m=d)
    data = np.polynomial.polynomial.polyval(u,H).T/h**d
    mat = sp.csr_matrix((data.ravel(),(np.arange(len(x)).repeat(4),
              (2*element[:,None]+np.arange(4)).ravel())),shape=(len(x),2*(length//h+1)))
    if symmetric:
        mat = mat[:,np.arange(mat.shape[1])!=1]
    return mat


def finite_elements(h, natural, D, nu):
    # Integrate the stiffness exactly with 4x4 Gauss points per element.
    # Integrate piecewise constant thermal curvature on each 5 mm cell.
    def shapes(x,y,i,j):
        return sp.kron(hermite(y,150,h,j,True),hermite(x,600,h,i),format='csr')
    def quad(size,step,n):
        u,w = np.polynomial.legendre.leggauss(n)
        pts = (np.arange(0,size,step)[:,None]+(u+1)*step/2).ravel()
        return pts,np.tile(w*step/2,size//step)
    x,wx = quad(600,h,4)
    y,wy = quad(150,h,4)
    W = sp.diags(np.kron(wy,wx)*D)
    a,b,c = [shapes(x,y,i,j) for i,j in [(2,0),(0,2),(1,1)]]
    K = a.T@W@(a+nu*b)+b.T@W@(b+nu*a)+2*(1-nu)*c.T@W@c
    x,wx = quad(600,5,2)
    y,wy = quad(150,5,2)
    weights = np.kron(wy,wx)
    curvature = natural.repeat(2,axis=0).repeat(2,axis=1).ravel()
    force = D*(1+nu)*(shapes(x,y,2,0)+shapes(x,y,0,2)).T@(weights*curvature)
    rhs = force-WEIGHT/(600*150)*(shapes(x,y,0,0).T@weights)
    return K,rhs,shapes(X+300,Y,0,0)


def patch_test(D,nu):
    # With both curvatures equal to k, w=k(x²+y²)/2 has no bending
    # residual. Subtract the cold load to isolate the curvature term.
    k = 4e-5
    h = 30
    temp = np.full((30,120), k)
    K, load, B = finite_elements(h,temp,D,nu)
    _, cold, _ = finite_elements(h,0*temp,D,nu)
    x,y = np.meshgrid(np.arange(-300,301,h),np.arange(0,151,h))
    q = np.zeros((2*len(y),2*x.shape[1]))
    q[::2,::2] = .5*k*(x*x+y*y)
    q[::2,1::2] = k*h*x
    q[1::2,::2] = k*h*y
    q = np.delete(q,1,axis=0).ravel()
    xx,yy = np.meshgrid(X,Y)
    np.testing.assert_allclose(B@q,.5*k*(xx*xx+yy*yy).ravel(),atol=1e-10)
    np.testing.assert_allclose(K@q,load-cold,atol=1e-7)
    print('Hermite constant-curvature patch test passed.')


def compare(out,natural,D,nu,ritz):
    import csv
    patch_test(D,nu)
    with (out/'plate-methods.csv').open('w') as f, (out/'plate-profiles.csv').open('w') as curves:
        w = csv.writer(f,lineterminator='\n')
        profiles = csv.writer(curves,lineterminator='\n')
        w.writerow(['method','DOFs','station_mm','free_bow_mm','held_bow_mm','free_max_lift_mm',
                    'held_max_lift_mm','left_N','right_N'])
        profiles.writerow(['method','station_mm','y_mm','free_height_mm','held_height_mm'])
        for h in [0,50,30,15,10]:
            args = ritz if not h else finite_elements(h,natural,D,nu)
            method = f'FE {h} mm' if h else 'Ritz 4'
            a = contact(*args,opening=18)
            for s in (100,140,180,220,260):
                b = contact(*args,station=s)
                row = [method,args[0].shape[0],s,a[0],b[0],a[3],b[3],b[1],b[2]]
                w.writerow(row)
                for y,ha,hb in zip(Y,a[-1],b[-1]):
                    profiles.writerow([method,s,y,ha,hb])
                if s==180:
                    print(row,flush=True)
                assert abs(b[0])<abs(a[0]) and b[3]<a[3]


def publish(out):
    # Derive the native readout and public profile viewer from the same run.
    import csv
    import json
    cases = {}
    lines = ['namespace atlas','// Generated by accel/contact_reference.py. 3600 W at 1200 s.',
             '// x = held midspan bow, y = maximum underside gap (mm).',
             'pub fn fe_result(station:f64) -> W3 {']
    with (out/'plate-methods.csv').open() as f:
        for r in csv.DictReader(f):
            if r['method'] not in ('FE 10 mm','Ritz 4'):
                continue
            key = 'FE' if r['method']=='FE 10 mm' else 'Ritz'
            s = r['station_mm']
            entry = cases.setdefault(s,{})[key] = {
                'free':[], 'held':[], 'peakA':round(float(r['free_max_lift_mm']),6),
                'peakB':round(float(r['held_max_lift_mm']),6)}
            if key=='FE':
                lines.append(f"    if station=={s}.0 {{return W3 {{x:{float(r['held_bow_mm']):.8f},y:{entry['peakB']},z:0.0}}}}")
    with (out/'plate-profiles.csv').open() as f:
        for r in csv.DictReader(f):
            if r['method'] not in ('FE 10 mm','Ritz 4'):
                continue
            entry = cases[r['station_mm']]['FE' if r['method']=='FE 10 mm' else 'Ritz']
            for k in ('free','held'):
                entry[k].append(round(float(r[k+'_height_mm']),6))
    (out.parent/'docs'/'profiles.json').write_text(json.dumps(cases,indent=2)+'\n')
    (out.parent/'src'/'fe_reference.blood').write_text('\n'.join(lines+['    W3 {x:0.0,y:0.0,z:0.0}','}'])+'\n')
