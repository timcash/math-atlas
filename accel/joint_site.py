"""Refresh the browser readouts directly from Blood simulator output."""
import csv,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'templates'))
from compose import inline,output
runs={}
for row in csv.DictReader(output('joints').splitlines()):
    key=str(int(float(row['J_per_mm'])))
    sample=[float(row[name]) for name in ('time_s','hot_C','peak_C','elastic_bow_mm','plastic_bow_mm','side_bow_mm')]
    runs.setdefault(key,[[],[],[]])[int(row['kind'])].append(sample)
# Independent, finer-grid comparison from the published validation run.
for line in output('refinement').splitlines():
    key,*values=line.split()
    cases=map(float,values)
    for seq,fine in zip(runs[key],cases):
        assert len(seq)==12 and seq[-1][0]==1200
        seq[-1].append(fine)
inline('joints.js','joints',runs)
import base64,subprocess
from compose import BENCH
packed=BENCH.parent/'fixtures.atc'
subprocess.run([BENCH,'columns',packed],check=True)
inline('columns.js','fixtures',base64.b64encode(packed.read_bytes()).decode('ascii'))
