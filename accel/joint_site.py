"""Package the native graph and numerical comparisons for the static viewer."""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
slides = []
links = [[] for _ in range(12)]
with (ROOT/'build/ga/lessons.tsv').open() as stream:
    for parts in csv.reader(stream,delimiter='\t',quoting=csv.QUOTE_NONE):
        kind,index,*fields = parts
        i = int(index)
        if kind=='slide':
            assert i==len(slides) and len(fields)==9 and fields[3]
            slides.append(dict(text=fields,inputs=[],outputs=[]))
        elif kind=='edge':
            j = int(fields[0])
            assert i<j
            slides[j]['inputs'].append(i)
            slides[i]['outputs'].append(j)
        else:
            assert kind=='uses'
            links[i].append(int(fields[0]))
assert len(slides)==347 and sum(len(s['inputs']) for s in slides)==938
assert all(len(set(x))==len(x)==81 for x in links[8:11])
assert len(set(links[11]))==len(links[11])==91
assert set(range(308,len(slides)))<=set(sum(links[8:],[]))
runs = {}
with (ROOT/'bench/joints.csv').open() as stream:
    for row in csv.DictReader(stream):
        key = str(int(float(row['J_per_mm'])))
        k = int(row['kind'])
        sample = [float(row[name]) for name in
                  ('time_s','hot_C','peak_C','elastic_bow_mm','plastic_bow_mm','side_bow_mm')]
        runs.setdefault(key,[[],[],[]])[k].append(sample)
with (ROOT/'bench/joint-refinement.csv').open() as stream:
    for row in csv.DictReader(stream):
        if row['h_mm']!='1':
            continue
        run = runs[row['J_per_mm']][['butt','lap','tee'].index(row['joint'])]
        assert len(run)==12 and run[-1][0]==1200
        run[-1].append(float(row['plastic_bow_mm']))
assert all(len(run[-1])==7 for cases in runs.values() for run in cases)
(ROOT/'docs/joints.json').write_text(json.dumps(dict(slides=slides,links=links[8:],runs=runs),
    ensure_ascii=False,indent=1)+'\n')

# Keep the web readouts tied to the exact 201 states shown by the Blood film.
fixtures = [[[] for _ in range(3)] for _ in range(6)]
with (ROOT/'bench/fixtures.csv').open() as stream:
    for r in csv.DictReader(stream):
        seq = fixtures[int(r['case'])][int(r['column'])]
        assert len(seq)==int(r['frame'])
        seq.append([round(float(r[k]),6) for k in
                    ('time_s','max_C','bow_mm','moment_Nm','max_MPa','gripped')])
assert all(len(seq)==201 for f in fixtures for seq in f)
(ROOT/'docs/fixtures.json').write_text(json.dumps(fixtures,separators=(',',':'))+'\n')
