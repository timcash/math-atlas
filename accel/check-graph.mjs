import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {sources,chapters,clipFor,lessons,graphData} from '../docs/film.js'
const native=readFileSync('src/library.blood','utf8')
const edges=[...native.matchAll(/=>\[([\d, ]+)\]/g)].map(m=>m[1].split(',').map(Number))
const slides=lessons(),{points,zones,samples}=graphData()
const firstMovie=slides.length+samples.length
assert.equal(new Set(points.filter(p=>p.template).map(p=>p.template.lab)).size,samples.length)
for(const [id,p] of points.entries()){
  if(!p.template)continue
  const lab=points[slides.length+p.template.lab]
  assert(lab.inputs.includes(id))
  assert(points[firstMovie+p.feature].inputs.includes(id))
  assert.deepEqual(p.inputs,slides[id].inputs)
}
assert.deepEqual(edges,points.slice(firstMovie).map(p=>p.inputs))
assert.deepEqual(edges.slice(0,8),sources)
assert.equal(sources.length,chapters.length)
sources.forEach(([primary,...ids],i)=>{
  assert.equal(primary+1,chapters[i][0])
  for(const id of [primary,...ids]){
    assert.ok(slides[id].text[2])
    assert.equal(clipFor(id),i)
  }
})
const featured=points.slice(0,slides.length).filter(p=>p.feature!=null)
assert(featured.length>=60)
points.slice(0,slides.length).forEach(({feature},id)=>{
  if(feature==null)return
  const film=points[firstMovie+feature]
  assert(film.inputs.includes(id))
  assert(film.seconds>=7)
})
zones.forEach(({count},i)=>assert.equal(points.filter(p=>p.zone===i).length,count))
for(const p of points.slice(firstMovie)){
  assert(p.lab>=0&&p.lab<=samples.length)
  assert(existsSync('docs/'+p.file))
}
console.log(zones.length,'neighborhoods,',edges.length-1,'films,',points.length,'points')
const {source}=graphData()
assert.equal(source,readFileSync('src/columns.blood','utf8'))
const code=points.filter(p=>p.template?.code)
assert.ok(code.length>=6)
const lines=source.split('\n')
for(const {template:t} of code){
  assert.ok(lines[t.first].includes('fn '+t.code+'('))
  assert.equal(lines[t.last],'}')
}
const {sample,rows,stride}=await import('../docs/columns.js')
assert.equal(rows,3618)
assert.equal(stride,201)
assert.ok(Math.abs(sample(1,2,0,200)-.156666)<.000001)
const chart=readFileSync('src/template_course.blood','utf8').split('fn free_bow')[1]
for(let i=0;i<201;i++){
  const match=chart.match(new RegExp('\\n    '+i+'=>([-.0-9]+)'))
  assert.ok(Math.abs(sample(1,2,0,i)-Number(match[1]))<1e-9)
}

// Cross-check the compiled, labeled edges against the original prerequisites.
const {relations}=graphData()
const links=new Set(relations.map(e=>e.src+'>'+e.dst))
assert.equal(links.size,relations.length)
for(const [i,p] of points.entries()){
  assert.ok(['algorithm','concept','simulation','film'].includes(p.kind)&&p.label)
  for(const j of p.inputs)assert.ok(links.has(j+'>'+i))
  const norm=Math.hypot(...p.world)
  if(zones[p.zone].title==='Category theory')assert.ok(norm<.2)
  else assert.ok(Math.abs(norm-1)<1e-6)
}
assert.equal(Math.hypot(...points[228].world),0)
const rank=i=>i<slides.length?i:i<firstMovie?points.length+i:i
for(const edge of relations){
  assert.ok(edge.label&&edge.properties&&rank(edge.src)<rank(edge.dst))
  if(edge.kind==='opens'){
    assert.equal(points[edge.dst].kind,'simulation')
    if(points[edge.src].file==='between-clamps.mp4')assert.equal(points[edge.dst].properties.solver,'src/span.blood')
    else assert.equal(edge.dst,slides.length+points[edge.src].lab)
  }
  else assert.ok(points[edge.dst].inputs.includes(edge.src))
}
console.log(relations.length,'unique labeled directed edges')
