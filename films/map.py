"""Generate both hosts' map data from one catalogue and the Blood graph."""
import json,math,subprocess,sys,re
from pathlib import Path
sys.path.insert(0,str(Path("templates").resolve()))
from compose import catalog, course, inline, BASE, ordered
templates,films,samples=catalog()
slides,uses=course()
docs=Path('docs')
LABS=[p['title'] for p in samples]
# Positions are normalized to a landscape camera. Portrait reflows the clusters.
zones=[
 ("Numbers & logic",.115,.25),("Vectors & matrices",.34,.20),("Motion lab",.60,.255),("Physics films",.855,.21),
 ("Analysis & computing",.155,.505),("Heat flow",.395,.475),("Weld films",.63,.54),("Welding lab",.88,.475),
 ("Geometry & algebra",.115,.775),("Solid mechanics",.353,.755),("Joints & fixtures",.565,.815),("Experiments",.82,.77)]
labs=LABS
# Keep the first twelve neighborhood numbers stable for existing deep links.
sections=list(dict.fromkeys(row['section'] for row in templates))
for name in sections:
    if name in [z[0] for z in zones]:
        raise ValueError(f'{name} is a built-in district. Choose a distinct section title.')
    zones.append((name,0,0))
if len(zones) in (16,17):
    zones=[(name,round(((i%4 if i<12 else i-12)+.5)/(4 if i<12 else len(zones)-12),5),round(.15+.2*(min(i//4,3)),5))
           for i,(name,_,_) in enumerate(zones)]
elif len(zones)<=14:
    for i in range(8,len(zones)):
        zones[i]=(zones[i][0],round((i-7.5)/(len(zones)-8),5),.758)
else:
    cols=math.ceil(math.sqrt(len(zones)*1.45))
    rows=math.ceil(len(zones)/cols)
    zones=[(name,round((i%cols+.5)/cols,5),round(.145+.645*(i//cols)/(rows-1),5))
           for i,(name,_,_) in enumerate(zones)]
core=len(zones)
zones.append(("Category theory",.5,.906))
for row in templates:
    spec=row['film']
    if spec['file']:
        index=[z[0] for z in zones].index(spec['neighborhood'])
        films.append(dict(zone=index,title=spec['title'],file=spec['file'],seconds=spec['seconds'],
                          inputs=[row['id']],start=spec['start'],lab=row['lab']))
    else:
        existing=next(f for f in films if f['title']==spec['title'])
        existing['inputs'].append(row['id'])
films=ordered(films)
targets=[f['lab'] for f in films]
def region(i):
    if i<51 or 59<=i<62:return 0
    if 62<=i<103 or 118<=i<143:return 1
    if 103<=i<215:return 4
    if 224<=i<=235:return core
    if i<263:return 8
    if i<276 or 308<=i<=315 or i==327 or i==336:return 5
    if i<332:return 9
    return 10
points=[dict(zone=region(i),title=s["text"][0],inputs=s["inputs"]) for i,s in enumerate(slides)]
for row in templates:
    p=points[row['id']]
    assert p['inputs']==row['inputs'] and slides[row['id']]['text']==row['text']
    p['zone']=12+sections.index(row['section'])
    p['template']={k:row[k] for k in ('slug','keywords','symbol','scene','cycles','lab','code')}
    if row['code']:p['template'].update(first=row['first'],last=row['last'])
points.extend(dict(zone=2 if i<6 else 7,title=name,inputs=uses[i]) for i,name in enumerate(labs))
# Prefer multi-chapter paths and fixture comparisons. Resolve by asset
# rather than assuming that a given film always has the same array index.
preferences=['vectors-motion','fixtures','weld-course','joints-225','physics-lab']
priority=sorted(range(len(films)),key=lambda i: preferences.index(films[i]['file'][:-4]) if films[i]['file'][:-4] in preferences else len(preferences))
for id,p in enumerate(points[:len(slides)]):
    best=next((i for i in priority if id in films[i]['inputs']),None)
    if best is not None:p['feature']=best
points.extend(films)
for zone,(name,x,y) in enumerate(zones):
    sites=[i for i,p in enumerate(points) if p["zone"]==zone]
    # A staggered grid leaves room for moving miniatures. Lessons grow in rings.
    for n,id in enumerate(sites):
        if id>=len(slides):
            cols=3 if len(sites)<=9 else 5 if len(sites)==13 else 4
            rows=math.ceil(len(sites)/cols)
            dx=((n%cols)-(min(len(sites)-(n//cols)*cols,cols)-1)/2)*.196/(cols-1)
            dy=(n//cols-(rows-1)/2)*(.075 if cols==5 or len(sites)==7 else .085)+.009*math.sin(n*2.4)
        else:
            theta=n*2.399963
            r=0 if len(sites)==1 else math.sqrt((n+.55)/len(sites))
            dx=.097*r*math.cos(theta)
            dy=.102*r*math.sin(theta)
        points[id].update(x=round(dx,6),y=round(dy,6))
    zones[zone]=dict(title=name,x=x,y=y,count=len(sites),kind=("concept" if len(sites)==1 else "concepts") if sites[0]<len(slides) else "simulators" if sites[0]<len(slides)+len(labs) else "films")
assert len(slides)==BASE+len(templates)
for f in films: assert (docs/f["file"]).is_file(),f
inline('film.js','lessons',slides)
# An orthographic rest pose with clusters on both hemispheres. Local
# offsets lie in the tangent plane before renormalization to the sphere.
def xyz(v):return [round(float(x),7) for x in v]
for i,zone in enumerate(zones):
    center=i==core
    inner=i>=11
    theta=(i-11+.5)*math.tau/(len(zones)-12) if inner else (i-.25)*math.tau/11
    r=0 if center else .49 if inner else .875
    x,y=r*math.cos(theta),r*math.sin(theta)
    z=0 if center else math.sqrt(1-r*r)*(-1 if i%2 else 1)
    zone['world']=xyz((x,y,z))
    for j,p in enumerate(points):
        if p['zone']!=i:continue
        if center:
            a=(j-224-int(j>228))*math.tau/11
            p['x'],p['y']=(0.0,0.0) if j==228 else (.077*math.cos(a),.096*math.sin(a))
            p['world']=xyz((1.66*p['x'],1.36*p['y'],0))
            continue
        u,v=1.95*p['x'],1.86*p['y']
        q=math.sqrt(1+u*u+v*v)
        p['world']=xyz(((x-u*y/r+v*z*x/r)/q,(y+u*x/r+v*z*y/r)/q,(z-v*r)/q))
# Stable callout slots keep labels legible as the camera orbits.
by_x=sorted(range(core),key=lambda i:zones[i]['world'][0])
for side,ids in enumerate((by_x[:core//2],by_x[core//2:])):
    for slot,i in enumerate(sorted(ids,key=lambda i:zones[i]['world'][1])):
        zones[i]['legend']=[side,round(.137+.695*slot/(len(ids)-1),5)]

inline('joints.js','links',uses[8:])
def quote(s):return json.dumps(s,ensure_ascii=False)
with open('src/library.blood','w') as out:
    def emit(s):print(s,file=out)
    emit('namespace atlas\n// Generated by films/map.py from the same catalogue as docs/film.js.')
    emit(f'pub const DISTRICTS:u64={len(zones)}')
    emit(f'pub const CORE_ZONE:u64={core}')
    emit('pub fn sphere_nodes() -> Vec<GlobePoint> {\n    let pts:Vec<GlobePoint>=[]')
    for p in points+zones:
        x,y,z=p['world']
        emit(f'    pts.push(GlobePoint {{x:{x},y:{y},z:{z}}})')
    emit('    move pts\n}')
    emit('pub fn legend_slot(i:u64) -> ui.canvas.Pt { match i {')
    for i,z in enumerate(zones[:-1]):
        x,y=z['legend']
        emit(f'    {i}=>pt({x}.0,{y})')
    emit('    _=>pt(0.5,0.5)\n} }')
    emit(f'pub const CLIPS:u64={len(films)}')
    for fn,kind,values in [('clip_file','std.ffi.CStr',['c'+quote(f['file']) for f in films]),
                           ('clip_start','i32',[str(f['start']) for f in films]),
                           ('clip_seconds','i32',[str(f['seconds']) for f in films]),
                           ('film_lab','u64',list(map(str,targets))),('clip_title','str',[quote(f['title']) for f in films]),('clip_math','Vec<u64>',[str(f['inputs']) for f in films]),('district_name','str',[quote(z['title']) for z in zones]),('district_count','str',[quote(str(z['count'])+' '+z['kind']) for z in zones]),('district_pt','ui.canvas.Pt',[f"pt({z['x']},{z['y']})" for z in zones])]:
        emit(f'pub fn {fn}(i:u64) -> {kind} {{ match i {{')
        for n,v in enumerate(values):emit(f'    {n if n<len(values)-1 else "_"}=>{v}')
        emit('} }')
    for const,name in [('SPAN_FILM','Between the clamps'),('SPAN_LAB','Clamp spacing lab')]:
        emit(f'pub const {const}:u64={next(i for i,f in enumerate(films) if f["title"]==name)}')
    emit('pub fn feature(id:u64) -> u64 { match id {')
    for id,p in enumerate(points[:len(slides)]):
        if 'feature' in p:emit(f"    {id}=>{p['feature']}")
    emit('    _=>CLIPS\n} }')
    emit('pub fn addresses() -> Vec<Site> {\n    let points:Vec<Site>=[]')
    for p in points: emit("    points.push(Site {zone:%s,x:%s,y:%s})"%(p["zone"],p["x"],p["y"]))
    emit('    move points\n}')

# Recompile after emitting the terminal table. The typed graph in Blood
# supplies both hosts, including launch links and per-edge properties.
from compose import output,BENCH
subprocess.check_call(['blood','build','--release','atlas.ga.main','-o',str(BENCH)])
relations=[]
for line in output('graph').splitlines():
    record,*fields=line.split('\t')
    if record=='node':
        i,kind,label=fields
        item=points[int(i)]
        assert item['title']==label or kind=='simulation'
        item['label']=label
        item.update(kind=kind,properties={})
    elif record=='relation':
        a,b,kind,label=fields
        item=dict(src=int(a),dst=int(b),kind=kind,label=label,properties={})
        relations.append(item)
    else:
        assert record=='property'
        key,kind,value=fields
        item['properties'][key]=int(value) if kind=='count' else value=='true' if kind=='flag' else value
inline('film.js','graph',dict(zones=zones,points=points,samples=samples,relations=relations,source=Path('src/columns.blood').read_text()))
