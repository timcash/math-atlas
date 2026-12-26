"""Collect only rail power, never task details. Single warm serial benchmark."""
import csv, pathlib, re, subprocess, time, threading, statistics
from pathlib import Path
samples=[]
def sample():
    cmd=['sudo','-n','/usr/bin/powermetrics','-b','1','-i','100','-n','1000','--samplers','cpu_power,gpu_power,ane_power']
    with subprocess.Popen(cmd,stdout=subprocess.PIPE,text=True) as p:
        for line in p.stdout:
            if line.startswith('*** Sampled'): current={}
            m=re.match(r'^(CPU|GPU|ANE) Power: ([\d.]+) mW',line)
            if m:
                current[m[1]]=float(m[2])
                if m[1]=='ANE': samples.append([time.time_ns(),current['CPU'],current['GPU'],current['ANE']])
        if p.wait(): raise RuntimeError('powermetrics failed')
thread=threading.Thread(target=sample)
thread.start()
time.sleep(1.3)
with open('bench/times.csv','w') as f:
    subprocess.run(['build/ga/bench','bench'],stderr=f,check=True)
thread.join()
with open('bench/power.csv','w') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['end_ns','CPU_mW','GPU_mW','ANE_mW'])
    w.writerows(samples)
with open('bench/throughput.csv','w') as f:
    w=csv.writer(f,lineterminator='\n')
    w.writerow(['operation','N','path','us','million_per_s','windows','cpu_mW','gpu_mW','ane_mW','rail_nJ_per_item'])
    for r in csv.reader(open('bench/times.csv')):
        if r[0]!='bench':continue
        n,d,count,ns,start,end=map(int,r[2:8])
        hits=[row for row in samples if start+160000000 < row[0] < end-20000000]
        assert len(hits)>2
        rail=[statistics.mean(s[j] for s in hits) for j in [1,2,3]]
        idx=0 if d==3 or (d==2 and rail[2]<1) else d
        w.writerow([r[1],n,['blood','metal','coreml','blood_mlp'][d],round(ns/count/1000,3),round(n*count*1000/ns,3),len(hits),*[round(x,1) for x in rail],round(rail[idx]*ns/1000/count/n,3)])
