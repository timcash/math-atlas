import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {sources,chapters,clipFor} from '../docs/film.js'
const native=readFileSync('src/library.blood','utf8')
const edges=[...native.matchAll(/=>\[([\d, ]+)\]/g)].map(m=>m[1].split(',').map(Number))
const {slides}=JSON.parse(readFileSync('docs/joints.json','utf8'))
const {points,zones}=JSON.parse(readFileSync('docs/atlas-map.json','utf8'))
assert.deepEqual(edges,points.slice(359).map(p=>p.inputs))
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
  const film=points[359+feature]
  assert(film.inputs.includes(id))
  assert(film.seconds>7)
})
zones.forEach(({count},i)=>assert.equal(points.filter(p=>p.zone===i).length,count))
for(const p of points.slice(359)){
  assert(p.lab>=0&&p.lab<=12)
  assert(existsSync('docs/'+p.file))
}
console.log(zones.length,'neighborhoods,',edges.length,'films,',points.length,'points')
