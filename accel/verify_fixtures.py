"""Check release histories against analytic springback, symmetry and SciPy."""
import csv
import numpy as np
from verify_joints import BENCH, NAMES, solve

data = np.loadtxt(BENCH/'fixtures.csv',skiprows=1,delimiter=',').reshape(6,3,201,10)
assert np.isfinite(data).all()
np.testing.assert_allclose(data[0,:,160,5],[0,0,6.39*5/16],atol=.00008)
np.testing.assert_allclose(data[0,:,159,6],454.4*np.array([.5,1,1.375]),atol=.03)
np.testing.assert_allclose(data[1,:,:,5:7],-data[2,:,:,5:7],atol=1e-8)
assert abs(data[3,:,:,5:7]).max()<1e-8
assert abs(data[:,:,:,6][data[:,:,:,9]==0]).max()<1e-7
results=[]
for case,kind in zip((1,4,5),NAMES):
    for col,release in enumerate((0,5,1200)):
        row=data[case,col,-1]
        check=solve(kind,225,2,.05,'explicit',release)[-1]
        np.testing.assert_allclose(row[[5,7,8]],check[[4,6,7]],atol=1e-7)
        fine=solve(kind,225,1,.025,'CN',release)[-1]
        results.append((kind,release,row[5],check[4],fine[4]))
        print(*results[-1],flush=True)
with (BENCH/'fixture-refinement.csv').open('w') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['joint','release_s_0_is_free','blood_mm','scipy_mm','fine_CN_mm'])
    w.writerows(results)
