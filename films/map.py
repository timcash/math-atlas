"""Generate both hosts' map data from one catalogue and the Blood graph."""
import json,math,subprocess,sys,re
from pathlib import Path
docs=Path("docs")
slides=json.loads((docs/"joints.json").read_text())["slides"]
edges=subprocess.run([sys.argv[1],"joint-links"],check=True,capture_output=True,text=True).stderr.splitlines()
uses=[[] for _ in range(12)]
for line in edges:
    if line.startswith("uses\t"):
        _,i,n=line.split()
        uses[int(i)].append(int(n))
assert all(uses)
# Positions are normalized to a landscape camera. Portrait reflows the clusters.
zones=[
 ("Numbers & logic",.115,.25),("Vectors & matrices",.34,.20),("Motion lab",.60,.255),("Physics films",.855,.21),
 ("Analysis & computing",.155,.505),("Heat flow",.395,.475),("Weld films",.63,.54),("Welding lab",.88,.475),
 ("Geometry & algebra",.115,.775),("Solid mechanics",.353,.755),("Joints & fixtures",.565,.815),("Experiments",.82,.77)]
labs=["Angular impulse","Collision","Pendulums","Newton’s cradle","Piano action","Neural rotors","Seam tracking","Weld distortion","Butt joint","Lap joint","T-joint","Fixture tests"]
films=[]
def film(zone,title,slug,seconds,ids,start=0):
    films.append(dict(zone=zone,title=title,file=slug+".mp4",seconds=seconds,inputs=ids,start=start))
js=(docs/"film.js").read_text()
chapters=re.findall(r"\[(\d+), '([^']+)',",js)
sources=json.loads(js.split('const sources = ')[1].split('export')[0])
for n,((lesson,title),ids) in enumerate(zip(chapters,sources)):
    assert ids[0]==int(lesson)-1
    film(6,title,"why-welds-bend",7,ids,n*7)
for n in range(3):
    film(6,slides[267+n]["text"][0],"heat-topics",7,[267+n],7*n)
film(3,"Geometric product","geometric-product",7,[246,245,244])
film(3,"Map projections","atlas-projections",20,[65,73,249])
film(3,"Four experiments","physics-lab",28,[293,294,249])
film(3,"Piano action","piano-action",7,[293,244,249])
film(3,"Training","01-training",16,[297,298,295])
film(3,"Rollout","02-rollout",14,[296,249])
film(3,"Neural lab","neural-lab",9,[296,297,298])
film(3,"Atlas flight","math-atlas-flight",16,[246,293])
film(3,"Math Atlas","math-atlas-blood",40,[236,249,297])
film(11,"Tracking a seam","03-welding",20,[246,249,291])
film(11,"Clamp & release","clamp-and-release",30,[300,301,289])
film(11,"Plate distortion","weld-distortion",24,[306,278])
film(11,"Joint equations","weld-joint-math",651,[308,321,332])
film(11,"Three joints","joints-225",42,[333,334,335])
film(11,"Six fixtures","fixtures",84,[346,342,345])
film(11,"Welding table","weld",30,[263,299,301])
film(11,"Model checks","checks",30,[290,291,292])
film(11,"Weld dependencies","links",16,[259,270,282,289])
film(11,"Why welds bend","why-welds-bend",56,[int(n)-1 for n,_ in chapters])
film(11,"Training to welding","training-weld",50,[297,296,249])
# The long cut contains all eleven chapters, including their prerequisites.
weld_inputs=list(dict.fromkeys([267,268,269]+[id for chapter in sources for id in chapter]))
film(6,"Heat to welding","weld-course",77,weld_inputs)
film(3,"Vectors to motion","vectors-motion",84,list(range(242,250)))
# Zooming beyond a film enters its associated solver. Map projections
# and the whole-Atlas montage have no single corresponding solver.
targets=[7,7,8,11,11,8,8,11,7,7,7,0,12,0,4,5,5,5,0,12,6,7,7,8,8,11,7,7,7,7,6,7,0]
assert len(targets)==len(films)
for row,lab in zip(films,targets):row['lab']=lab
def region(i):
    if i<51 or 59<=i<62:return 0
    if 62<=i<103 or 118<=i<143:return 1
    if 103<=i<215:return 4
    if i<263:return 8
    if i<276 or 308<=i<=315 or i==327 or i==336:return 5
    if i<332:return 9
    return 10
points=[dict(zone=region(i),title=s["text"][0],inputs=s["inputs"]) for i,s in enumerate(slides)]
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
            cols=3 if len(sites)<=9 else 4
            rows=math.ceil(len(sites)/cols)
            dx=((n%cols)-(min(len(sites)-(n//cols)*cols,cols)-1)/2)*.196/(cols-1)
            dy=(n//cols-(rows-1)/2)*.085+.009*math.sin(n*2.4)
        else:
            theta=n*2.399963
            r=math.sqrt((n+.55)/len(sites))
            dx=.097*r*math.cos(theta)
            dy=.102*r*math.sin(theta)
        points[id].update(x=round(dx,6),y=round(dy,6))
    zones[zone]=dict(title=name,x=x,y=y,count=len(sites),kind="concepts" if sites[0]<347 else "simulators" if sites[0]<359 else "films")
assert len(slides)==347 and len(chapters)==8
for f in films: assert (docs/f["file"]).is_file(),f
(docs/"atlas-map.json").write_text(json.dumps(dict(zones=zones,points=points),ensure_ascii=False,separators=(',',':'))+'\n')
def quote(s):return json.dumps(s,ensure_ascii=False)
with open('src/library.blood','w') as out:
    def emit(s):print(s,file=out)
    emit('namespace atlas\n// Generated by films/map.py from the same catalogue as docs/atlas-map.json.')
    emit(f'pub const CLIPS:u64={len(films)}')
    for fn,kind,values in [('film_lab','u64',list(map(str,targets))),('clip_title','str',[quote(f['title']) for f in films]),('clip_math','Vec<u64>',[str(f['inputs']) for f in films]),('district_name','str',[quote(z['title']) for z in zones]),('district_count','str',[quote(str(z['count'])+' '+z['kind']) for z in zones]),('district_pt','ui.canvas.Pt',[f"pt({z['x']},{z['y']})" for z in zones])]:
        emit(f'pub fn {fn}(i:u64) -> {kind} {{ match i {{')
        for n,v in enumerate(values):emit(f'    {n if n<len(values)-1 else "_"}=>{v}')
        emit('} }')
    emit('pub fn feature(id:u64) -> u64 { match id {')
    for id,p in enumerate(points[:len(slides)]):
        if 'feature' in p:emit(f"    {id}=>{p['feature']}")
    emit('    _=>CLIPS\n} }')
    emit('pub fn addresses() -> Vec<Site> {\n    let points:Vec<Site>=[]')
    for p in points: emit("    points.push(Site {zone:%s,x:%s,y:%s})"%(p["zone"],p["x"],p["y"]))
    emit('    move points\n}')
