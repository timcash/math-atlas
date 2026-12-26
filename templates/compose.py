"""Compile the six Blood zoom levels and generate the two host bindings."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT=Path(__file__).resolve().parents[1]
BENCH=ROOT/'build/ga/bench'
BASE,EDGES,GROUPS=347,938,41
SYMBOLS=dict(projection=0,rotation=249,matrix=71,diffusion=336,collision=1,
             cradle=3,lever=4,seam=5,moving=267,bend=332,release=342,
             columns=501,pack=502,word=503,check=504,scan=505,roundtrip=506)

def output(command):
    return subprocess.run([BENCH, command],capture_output=True,text=True,check=True).stderr

def catalog():
    lessons,films,labs=[],[],[]
    for line in output('catalog').splitlines():
        kind,*v=line.split('\t')
        if kind=='lesson':
            slug,section,family,name,terms,eq,symbol,src,op,dst,lab,scene,cycles,a,b,c,title,file,start,duration,area,code=v
            lessons.append(dict(id=BASE+len(lessons),slug=slug,section=section,family=int(family),
                text=[name,section,eq,a,b,c,src,op,dst],keywords=terms,symbol=symbol,scene=scene,
                cycles=int(cycles),inputs=[],lab=lab,code=code,film=dict(title=title,file=file,start=int(start),
                seconds=int(duration),neighborhood=area)))
        elif kind=='prerequisite': lessons[-1]['inputs'].append(int(v[0])-1)
        elif kind=='sample':
            title,file,start,duration=v
            labs.append(dict(title=title,file=file,start=int(start),seconds=int(duration)))
        elif kind=='film':
            zone,title,file,start,duration,lab=v
            films.append(dict(zone=int(zone),title=title,file=file,start=int(start),seconds=int(duration),lab=int(lab),inputs=[]))
        elif kind=='position': films[-1]['position']=int(v[0])
        elif kind=='uses': films[-1]['inputs'].append(int(v[0]))
        else: raise ValueError(line)
    for row in lessons:
        row['lab']=[p['title'] for p in labs].index(row['lab'])
        if row['code']:
            source=Path('src/columns.blood').read_text().splitlines()
            first=next(i for i,v in enumerate(source) if re.match(r'(pub|priv) fn '+re.escape(row['code'])+r'\(',v))
            row.update(first=first,last=source.index('}',first))
    return lessons,films,labs

def ordered(films):
    regular=[f for f in films if 'position' not in f]
    for f in sorted((f for f in films if 'position' in f),key=lambda f:f['position']):
        if not 1<=f['position']<=len(regular)+1:
            raise ValueError('Film slot out of range')
        regular.insert(f['position']-1,f)
    return regular

def validate(rows,films,media=True):
    families,names,slugs={},{},set()
    titles={f['title'] for f in films}
    for row in rows:
        slug=row['slug']
        def require(ok,why):
            if not ok: raise ValueError(f'{slug} / {why}')
        require(re.fullmatch('[a-z][a-z0-9-]*',slug) and slug not in slugs,'unique lowercase slug required')
        slugs.add(slug)
        name=row['text'][0]
        require(name not in names and all(t.strip() for t in row['text']),'empty text or duplicate title')
        names[name]=True
        family=row['family']
        require(0<=family<=8 and families.setdefault(row['section'],family)==family,'section family must be consistent, 0–8')
        require(len(families)<=12,'the section grid holds 12 extra sections')
        require(row['scene'] in SYMBOLS and row['symbol'] in SYMBOLS,f'unknown scene or symbol, choose {list(SYMBOLS)}')
        require(1<=row['cycles']<=4,'cycles must be 1–4')
        ids=row['inputs']
        require(ids and len(set(ids))==len(ids) and all(0<=j<row['id'] for j in ids),'use unique earlier lesson numbers')
        film=row['film']
        if not film['file']:
            require(film['title'] in titles and not film['seconds'] and not film['start'],'unknown recording or ambiguous cut')
            continue
        require(film['title'] not in titles,'duplicate film title')
        titles.add(film['title'])
        require(film['neighborhood'] in ['Physics films','Weld films','Experiments'],'unknown film neighborhood')
        require(re.fullmatch(r'[A-Za-z0-9_-]+\.mp4',film['file']),'use a plain MP4 filename')
        require(film['seconds']>7,'choose a cut longer than seven seconds')
        if media:
            path=ROOT/'docs'/film['file']
            require(path.is_file(),f'missing {path}')
            info=subprocess.run(['ffmpeg','-hide_banner','-i',str(path)],capture_output=True,text=True).stderr
            duration=re.search(r'Duration: (\d+):(\d+):([\d.]+)',info)
            require(duration and 'Video:' in info,'unreadable film')
            h,m,s=map(float,duration.groups())
            require(film['start']+film['seconds']<=3600*h+60*m+s+.04,'clip extends beyond file')

def course():
    slides=[]
    links=[[] for _ in range(12)]
    for line in output('joint-links').splitlines():
        kind,n,*args=line.split('\t')
        i=int(n)
        if kind=='slide':
            assert i==len(slides) and len(args)==9
            slides.append(dict(text=args,inputs=[],outputs=[]))
        elif kind=='edge':
            j=int(args[0])
            assert i<j
            slides[j]['inputs'].append(i)
            slides[i]['outputs'].append(j)
        else:
            assert kind=='uses'
            links[i].append(int(args[0]))
    return slides,links

def inline(path,key,data):
    """Replace an executable browser binding. No separate data fetch."""
    path=ROOT/'docs'/path
    s=path.read_text()
    a,b=f'/* Blood {key} */',f'/* End {key} */'
    prefix,rest=s.split(a,1)
    _,suffix=rest.split(b,1)
    payload=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
    path.write_text(prefix+a+payload+b+suffix)

def emit(rows):
    sections=list(dict.fromkeys(r['section'] for r in rows))
    def literal(val):
        return json.dumps(val, ensure_ascii=False).replace('$',r'$$')
    lines=['namespace atlas','// Generated by templates/compose.py. Edit src/templates.blood.',
           f'pub const CORE_LESSONS:u64={BASE}',f'pub const N:u64={BASE+len(rows)}',
           f'pub const M:u64={EDGES+sum(len(r["inputs"]) for r in rows)}',
           f'pub const GROUPS:u64={GROUPS+len(sections)}',
           'pub fn template_course(mut rows:Vec<Vec<str>>) {']
    for r in rows:
        lines.append('    rows.push('+literal(r['text'])+')')
    lines.extend(['}', 'pub fn template_seed(mut d:[f64]) {'])
    edge=EDGES
    for r in rows:
        members=[v for v in rows if v['section']==r['section']]
        slot=sections.index(r['section'])
        lines.append(f'    place(mut d,{r["id"]},{r["family"]},{GROUPS+slot},{slot%5},{members.index(r)},{len(members)})')
        for prev in r['inputs']:
            lines.append(f'    link(mut d,{edge},{prev},{r["id"]})')
            edge+=1
    lines.extend(['}', 'pub fn template_uses(mut ids:Vec<u64>,scene:u64) {'])
    for r in rows:
        lines.append(f'    if scene=={r["lab"]} {{ids.push({r["id"]})}}')
    lines.append('}')
    for key in ('symbol','scene','cycles','keywords'):
        typ='str' if key=='keywords' else 'u64'
        lines.append(f'pub fn template_{key}(id:u64) -> {typ} {{ match id {{')
        for r in rows:
            v=SYMBOLS[r[key]] if key in ('symbol','scene') else r[key]
            lines.append(f'    {r["id"]}=>{literal(v)}')
        lines.append(('    _=>""' if typ=='str' else '    _=>1')+'\n} }')
    for key in ('first','last'):
        lines.append(f'pub fn code_{key}(id:u64) -> u64 {{ match id {{')
        for r in rows:
            if r['code']: lines.append(f'    {r["id"]}=>{r[key]}')
        lines.append('    _=>0\n} }')
    lines.append('pub fn source_lines() -> Vec<str> {')
    lines.append('    let lines:Vec<str>=[]')
    for line in Path('src/columns.blood').read_text().splitlines():
        lines.append('    lines.push('+literal(line)+')')
    lines.append('    move lines\n}')
    import struct
    packed=BENCH.parent/'fixtures.atc'
    subprocess.run([BENCH,'columns',packed],check=True)
    buf=packed.read_bytes()
    _,n,_,stride=struct.unpack_from('<4I',buf)
    values=struct.unpack_from('<201f',buf,16+4*(2*n+3*stride))
    lines.append('pub fn free_bow(i:u64) -> f32 { match i {')
    for i,v in enumerate(values):
        lines.append(f'    {i}=>{v:.10f}')
    lines.append('    _=>0.0\n} }')
    return '\n'.join(lines)+'\n'

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true',help='validate the Blood definitions and MP4 ranges')
    parser.add_argument('--lessons-only',action='store_true',help='compile the course before rendering a new film')
    parser.add_argument('--previews',action='store_true',help='refresh the simulator and recording contact sheet')
    parser.add_argument('--results',action='store_true',help='run the Blood joint and fixture simulations again')
    args=parser.parse_args()
    os.chdir(ROOT)
    BENCH.parent.mkdir(parents=True,exist_ok=True)
    run=subprocess.check_call
    def compile_blood():
        run(['blood','build','--release','atlas.ga.main','-o',str(BENCH)])
    compile_blood()
    rows,films,labs=catalog()
    validate(rows,films,not args.lessons_only)
    generated=Path('src/template_course.blood')
    compiled=emit(rows)
    if generated.read_text()!=compiled:
        if args.check: raise ValueError('rebuild the generated template bindings')
        generated.write_text(compiled)
        compile_blood()
    slides,links=course()
    assert len(slides)==BASE+len(rows) and len(links)==len(labs)
    assert sum(len(s['inputs']) for s in slides)==EDGES+sum(len(r['inputs']) for r in rows)
    for r in rows:
        assert slides[r['id']]['text']==r['text'] and slides[r['id']]['inputs']==r['inputs']
        assert r['id'] in links[r['lab']]
        print(f'{r["id"]+1}  {r["text"][0]}  #template-{r["slug"]}-1 … 6',flush=True)
    if args.check or args.lessons_only:return
    run([sys.executable,'films/map.py'])
    if args.results:run([sys.executable,'accel/joint_site.py'])
    if args.previews:run([sys.executable,'films/previews.py'])
    run(['node','accel/check-graph.mjs'])

if __name__=='__main__':main()
